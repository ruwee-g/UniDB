export async function checkForAppUpdates(silent = true): Promise<void> {
  // Only run inside Tauri desktop app
  const isTauri = typeof window !== 'undefined' && '__TAURI_INTERNALS__' in window
  if (!isTauri) return

  try {
    const { check } = await import('@tauri-apps/plugin-updater')
    const { relaunch } = await import('@tauri-apps/plugin-process')

    const update = await check()
    if (!update) {
      if (!silent) window.alert('У вас установлена последняя версия.')
      return
    }

    const shouldInstall = window.confirm(
      `Доступна новая версия UniDB ${update.version}.\n\nУстановить обновление сейчас?`,
    )
    if (!shouldInstall) return

    await update.downloadAndInstall()
    await relaunch()
  } catch (err) {
    console.error('[updater]', err)
    if (!silent) {
      window.alert('Не удалось проверить обновления.')
    }
  }
}
