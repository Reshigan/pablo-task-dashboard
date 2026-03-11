export const KEYBOARD_SHORTCUTS = {
  NEW_TASK: 'n',
  EDIT_TASK: 'e',
  DELETE_TASK: 'd',
  MOVE_TO_TODO: '1',
  MOVE_TO_IN_PROGRESS: '2',
  MOVE_TO_DONE: '3',
  CLOSE_MODAL: 'Escape',
  SAVE: 'mod+s',
} as const;

export function isModKey(event: KeyboardEvent): boolean {
  return navigator.platform.toUpperCase().indexOf('MAC') >= 0
    ? event.metaKey
    : event.ctrlKey;
}

export function getShortcutLabel(shortcut: string): string {
  const isMac = navigator.platform.toUpperCase().indexOf('MAC') >= 0;
  const mod = isMac ? '⌘' : 'Ctrl';
  
  return shortcut.replace('mod+', mod + '+');
}

export function handleKeyboardShortcut(
  event: KeyboardEvent,
  shortcuts: Record<string, () => void>
): void {
  const key = event.key.toLowerCase();
  const isMod = isModKey(event);
  
  // Handle mod+key shortcuts
  for (const [shortcut, handler] of Object.entries(shortcuts)) {
    if (shortcut.includes('mod+')) {
      const shortcutKey = shortcut.replace('mod+', '');
      if (isMod && key === shortcutKey) {
        event.preventDefault();
        handler();
        return;
      }
    } else if (key === shortcut.toLowerCase()) {
      event.preventDefault();
      handler();
      return;
    }
  }
}