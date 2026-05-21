const STORAGE_KEY = "tender_form_draft";

export const saveDraft = (data: unknown) => {
  sessionStorage.setItem(STORAGE_KEY, JSON.stringify(data));
};

export const loadDraft = <T>() => {
  const raw = sessionStorage.getItem(STORAGE_KEY);
  return raw ? (JSON.parse(raw) as T) : null;
};

export const clearDraft = () => {
  sessionStorage.removeItem(STORAGE_KEY);
};
