import { useCallback, useState } from "react";

/** One entry per popUp name; `data` is what `handlePopUpOpen` stored for it. */
export type UsePopUpState<D> = {
    [K in keyof D]: {
        isOpen: boolean;
        data?: D[K];
    }
}

export interface UsePopUpReturn<D> {
    popUp: UsePopUpState<D>;
    handlePopUpOpen: <K extends keyof D>(popUpName: K, data?: D[K]) => void;
    handlePopUpClose: (popUpName: keyof D) => void;
    handlePopUpToggle: (popUpName: keyof D, state?: boolean) => void;
}

/**
 * This hook is used to manage multiple popUps/modal/dialog in a page
 * Provides api to open,close,toggle and also store temporary data for the popUp
 * Pass the data type of each popUp as `D`, with `undefined` for those without data.
 * @param popUpNames: the names of popUp containers eg: ["popUp1","second"]
 */
export const usePopUp = <D extends object = never>(
    popUpNames: readonly (keyof D & string)[]
): UsePopUpReturn<D> => {
    const [popUp, setPopUp] = useState<UsePopUpState<D>>(
        () => Object.fromEntries(
            popUpNames.map((popUpName) => [popUpName, { isOpen: false }])
        ) as UsePopUpState<D> // Object.fromEntries loses the key names
    );

    const handlePopUpOpen = useCallback(<K extends keyof D>(popUpName: K, data?: D[K]) => {
        setPopUp((oldState) => ({ ...oldState, [popUpName]: { isOpen: true, data } }));
    }, []);

    const handlePopUpClose = useCallback((popUpName: keyof D) => {
        setPopUp((oldState) => ({ ...oldState, [popUpName]: { isOpen: false } }));
    }, []);

    const handlePopUpToggle = useCallback((popUpName: keyof D, state?: boolean) => {
        setPopUp((oldState) => ({
            ...oldState,
            [popUpName]: { isOpen: typeof state === "undefined" ? !oldState[popUpName].isOpen : state }
        }));
    }, []);

    return { popUp, handlePopUpOpen, handlePopUpClose, handlePopUpToggle };
};
