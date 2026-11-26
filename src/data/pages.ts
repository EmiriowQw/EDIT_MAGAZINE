export const informationPages = {
  contact: {
    title: "Будем на связи",
    eyebrow: "КОНТАКТЫ",
    intro:
      "Место для личного знакомства. Контакты и адрес появятся здесь после подтверждения бутиком.",
  },
  delivery: {
    title: "Доставка и примерка",
    eyebrow: "С ЗАБОТОЙ О ВАШЕМ ВРЕМЕНИ",
    intro:
      "Эта страница подготовлена для будущих условий доставки. Покупки в демонстрационной витрине пока недоступны.",
  },
  returns: {
    title: "Обмен и возврат",
    eyebrow: "ВАШ КОМФОРТ",
    intro: "Здесь появятся утверждённые бутиком условия обмена и возврата.",
  },
  "size-guide": {
    title: "Найдите свою посадку",
    eyebrow: "РАЗМЕРНАЯ СЕТКА",
    intro: "Несколько простых ориентиров, чтобы выбор размера стал понятнее.",
  },
  privacy: {
    title: "Конфиденциальность",
    eyebrow: "ВАШИ ДАННЫЕ",
    intro:
      "Редактируемый черновик страницы. Политика обработки персональных данных ещё не утверждена.",
  },
  terms: {
    title: "Условия использования",
    eyebrow: "ПРАВОВАЯ ИНФОРМАЦИЯ",
    intro:
      "Редактируемый черновик. Условия продажи и реквизиты магазина будут добавлены перед запуском заказов.",
  },
  wishlist: {
    title: "Ваше избранное",
    eyebrow: "ТО, ЧТО ОТКЛИКАЕТСЯ",
    intro: "Вещи, к которым хочется вернуться. Список сохраняется в этом браузере.",
  },
  cart: {
    title: "Ваша корзина",
    eyebrow: "СОБИРАЯ СВОЮ ИСТОРИЮ",
    intro: "Выбранные товары, размеры и цвета. Приём заказов пока закрыт.",
  },
  checkout: {
    title: "Оформление заказа",
    eyebrow: "СЛЕДУЮЩАЯ ГЛАВА",
    intro: "Приём заказов ещё не открыт.",
  },
} as const;

export type InformationPageSlug = keyof typeof informationPages;

export function getInformationPage(slug: string) {
  return Object.prototype.hasOwnProperty.call(informationPages, slug)
    ? informationPages[slug as InformationPageSlug]
    : undefined;
}
