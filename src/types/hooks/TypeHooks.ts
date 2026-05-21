export interface TypeSharedSearchProps<T> {
  data: T[] | undefined;
  setSearchQuery: React.Dispatch<React.SetStateAction<string>>;
}

export interface TypeSharedSearchResultProps<T> {
  filteredOutput: T[] | undefined;
  getSearchInput: React.ChangeEventHandler<HTMLInputElement>;
}