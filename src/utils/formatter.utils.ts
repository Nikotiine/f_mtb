export function DateFormatter(date: Date | string, format: 'short' | 'medium' | 'long' = 'medium') {
  const options: Intl.DateTimeFormatOptions = {
    dateStyle: format,
    timeStyle: format === 'short' ? undefined : 'short',
  }

  return new Intl.DateTimeFormat('fr-FR', options).format(new Date(date))
}

export function dateTimeLocal(value: Date | string) {
  const date = new Date(value)
  const pad = (part: number) => String(part).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`
}
