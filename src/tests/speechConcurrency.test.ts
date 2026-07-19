import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { resetSpeechServiceForTests, speakEnglish } from "../lib/speech";

class MockUtterance {
  text: string;
  lang = "";
  rate = 1;
  pitch = 1;
  volume = 1;
  voice: SpeechSynthesisVoice | null = null;
  onstart: ((event: SpeechSynthesisEvent) => void) | null = null;
  onend: ((event: SpeechSynthesisEvent) => void) | null = null;
  onerror: ((event: SpeechSynthesisErrorEvent) => void) | null = null;

  constructor(text: string) {
    this.text = text;
  }
}

describe("speech playback concurrency", () => {
  const utterances: MockUtterance[] = [];
  const synthesis = {
    getVoices: vi.fn(() => [] as SpeechSynthesisVoice[]),
    speak: vi.fn((utterance: MockUtterance) => utterances.push(utterance)),
    cancel: vi.fn(),
    resume: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    speaking: false,
    pending: false,
    paused: false,
  };

  beforeEach(() => {
    utterances.length = 0;
    Object.values(synthesis).forEach((value) => {
      if (typeof value === "function" && "mockClear" in value) value.mockClear();
    });
    Object.defineProperty(window, "speechSynthesis", {
      configurable: true,
      value: synthesis,
    });
    vi.stubGlobal("SpeechSynthesisUtterance", MockUtterance);
    resetSpeechServiceForTests();
  });

  afterEach(() => {
    resetSpeechServiceForTests();
    vi.unstubAllGlobals();
  });

  it("ignores a canceled event from an older utterance after a new playback starts", () => {
    const onEnd = vi.fn();

    speakEnglish("first", {}, { onEnd });
    speakEnglish("second", {}, { onEnd });

    utterances[0].onerror?.({ error: "canceled" } as SpeechSynthesisErrorEvent);
    expect(onEnd).not.toHaveBeenCalled();

    utterances[1].onerror?.({ error: "canceled" } as SpeechSynthesisErrorEvent);
    expect(onEnd).toHaveBeenCalledTimes(1);
  });
});
