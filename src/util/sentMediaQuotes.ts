import type { ApiMediaQuote } from '../api/types';

import { ACCOUNT_SLOT } from './multiaccount';

// `inputReplyToMessage` has no field for a quoted part of a voice message yet, so the server drops it.
// Until it echoes the range back in `messageReplyHeader`, replies sent from this device keep it here.
const STORAGE_KEY = `tt-sent-media-quotes_${ACCOUNT_SLOT || 1}`;
const MAX_ENTRIES = 500;

let entries: Record<string, ApiMediaQuote> | undefined;

export function getSentMediaQuote(chatId: string, messageId: number) {
  return readEntries()[buildKey(chatId, messageId)];
}

export function saveSentMediaQuote(chatId: string, messageId: number, mediaQuote: ApiMediaQuote) {
  const current = readEntries();
  current[buildKey(chatId, messageId)] = mediaQuote;

  const keys = Object.keys(current);
  keys.slice(0, keys.length - MAX_ENTRIES).forEach((key) => {
    delete current[key];
  });

  localStorage.setItem(STORAGE_KEY, JSON.stringify(current));
}

function readEntries() {
  if (!entries) {
    try {
      entries = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}') as Record<string, ApiMediaQuote>;
    } catch {
      entries = {};
    }
  }

  return entries;
}

function buildKey(chatId: string, messageId: number) {
  return `${chatId}_${messageId}`;
}
