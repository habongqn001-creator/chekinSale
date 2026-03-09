import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { Lang, t as translate } from './i18n';

interface I18nContextType {
    lang: Lang;
    setLang: (lang: Lang) => void;
    t: (key: string, fallback?: string) => string;
}

const I18nContext = createContext<I18nContextType>({
    lang: 'VI',
    setLang: () => { },
    t: (key: string) => key,
});

interface I18nProviderProps {
    initialLang?: Lang;
    lang?: Lang;
    onLangChange?: (lang: Lang) => void;
    children: React.ReactNode;
}

export function I18nProvider({ initialLang = 'VI', lang: controlledLang, onLangChange, children }: I18nProviderProps) {
    const [internalLang, setInternalLang] = useState<Lang>(initialLang);
    const lang = controlledLang ?? internalLang;

    useEffect(() => {
        if (controlledLang === undefined) {
            setInternalLang(initialLang);
        }
    }, [initialLang, controlledLang]);

    const setLang = useCallback(
        (nextLang: Lang) => {
            if (controlledLang === undefined) {
                setInternalLang(nextLang);
            }
            onLangChange?.(nextLang);
        },
        [controlledLang, onLangChange]
    );

    const t = useCallback(
        (key: string, fallback?: string): string => translate(lang, key, fallback),
        [lang]
    );

    return (
        <I18nContext.Provider value={{ lang, setLang, t }}>
            {children}
        </I18nContext.Provider>
    );
}

export function useI18n() {
    return useContext(I18nContext);
}
