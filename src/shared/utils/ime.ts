import type { KeyboardEvent } from 'react';

export const isImeComposing = (event: KeyboardEvent): boolean => event.nativeEvent.isComposing;
