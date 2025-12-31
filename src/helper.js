export const checkHeading = (str) => {
    return /^(\*)(\*)(.*)\*$/.test(str)
}

export const replaceStarsFromHeading = (str) => {
    return str.replace(/^(\*)(\*)|(\*)$/g, '')
}