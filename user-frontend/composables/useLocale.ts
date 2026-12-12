export const useLocale = () => {
  const { locale } = useI18n()
  return computed(() => locale.value)
}
