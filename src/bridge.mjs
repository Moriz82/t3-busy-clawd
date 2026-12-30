import { existsSync, rmSync } from 'node:fs'
import { startGuiServer } from './gui.mjs'
import { BRIDGE_PORT, getDefaultHotloadDir, refreshFrontend, turnOnMarker } from './hotload-frontend.mjs'
import { findT3Asar, runningT3, turnOnFrontend } from './t3-app.mjs'
import { resolveT3UserdataDir } from './watch.mjs'

const sleep = ms => new Promise(done => setTimeout(done, ms))

/** A bridge that someone started by hand can still have the port. Wait for it, because the service would only start again at once. */
async function listen(port, baseDir, isWanted) {
  while (isWanted()) {
    try {
      return await startGuiServer({ port, baseDir })
    } catch (err) {
      if (err.code !== 'EADDRINUSE') throw err
      console.log(`Port ${port} is in use. Trying again.`)
      await sleep(5000)
    }
  }
}

/** The bridge as a service: it runs until the T3 Code it has seen open is closed, or until the file `whileFile` is gone. */
export async function runBridge({ port = BRIDGE_PORT, baseDir, whileFile } = {}) {
  const isWanted = () => !whileFile || existsSync(whileFile)
  const server = await listen(port, baseDir, isWanted)
  if (!server) return
  const { url, close } = server
  console.log(`Busy Clawd bridge at ${url}`)
  let open = null
  while (isWanted()) {
    const pid = runningT3()
    if (pid && !open) {
      open = pid
      try {
        if (refreshFrontend({ asarPath: findT3Asar(pid), bridgeUrl: url })) console.log('Made the interface again for this T3 Code.')
      } catch (err) {
        console.error(`The interface stays as it was: ${err.message}`)
      }
    }
    if (open && pid !== open) {
      if (!pid && existsSync(turnOnMarker())) {
        turnOnFrontend(resolveT3UserdataDir(baseDir), getDefaultHotloadDir())
        rmSync(turnOnMarker())
      }
      break
    }
    await sleep(1000)
  }
  await close()
}
