import type { InjectionKey, Ref } from 'vue';

export interface InputContext {
    isFocused: Ref<boolean>;
    setFocused: (v: boolean) => void;
    hasError: Ref<boolean>;
}

export const INPUT_KEY = Symbol('Input') as InjectionKey<InputContext>;
