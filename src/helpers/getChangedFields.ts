export function getChangedFields<
    T extends Record<string, unknown>
>(oldData: T, newData: T) {
    const changeData: Record<
        string,
        { old: unknown; new: unknown }
    > = {}

    Object.keys(newData).forEach((key) => {
        const oldValue = oldData?.[key] ?? ''
        const newValue = newData?.[key] ?? ''

        if (oldValue !== newValue) {
            changeData[key] = {
                old: oldValue,
                new: newValue,
            }
        }
    })

    return changeData
}
