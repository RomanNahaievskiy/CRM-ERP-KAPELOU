import { useEffect, useId, useMemo, useState } from "react";
import type { KeyboardEvent } from "react";
import type { SelectOption } from "./form-types";

interface SearchableSelectProps {
  id?: string;
  value: string;
  options: SelectOption[];
  placeholder?: string;
  invalid?: boolean;
  onChange: (value: string) => void;
  onCreateOption?: (label: string) => void;
  createOptionLabel?: string;
}

export function SearchableSelect({
  id,
  value,
  options,
  placeholder = "Почніть вводити для пошуку",
  invalid,
  onChange,
  onCreateOption,
  createOptionLabel = "Додати власний варіант",
}: SearchableSelectProps) {
  const generatedId = useId();
  const inputId = id || generatedId;
  const listboxId = `${inputId}-options`;
  const selectedOption = options.find((option) => option.value === value);
  const [query, setQuery] = useState(selectedOption?.label || "");
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    setQuery(selectedOption?.label || "");
  }, [selectedOption?.label]);

  const filteredOptions = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase("uk");
    if (!normalizedQuery || selectedOption?.label === query) return options;
    return options.filter(({ label }) =>
      label.toLocaleLowerCase("uk").includes(normalizedQuery),
    );
  }, [options, query, selectedOption?.label]);
  const normalizedQuery = query.trim();
  const canCreateOption = Boolean(
    onCreateOption &&
    normalizedQuery &&
    !options.some(
      ({ label }) =>
        label.toLocaleLowerCase("uk") ===
        normalizedQuery.toLocaleLowerCase("uk"),
    ),
  );

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  const choose = (option: SelectOption) => {
    onChange(option.value);
    setQuery(option.label);
    setIsOpen(false);
  };

  const createOption = () => {
    if (!onCreateOption || !normalizedQuery) return;
    onCreateOption(normalizedQuery);
    setQuery("");
    setIsOpen(false);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setIsOpen(true);
      setActiveIndex((index) =>
        Math.min(index + 1, Math.max(0, filteredOptions.length - 1)),
      );
    }
    if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((index) => Math.max(0, index - 1));
    }
    if (event.key === "Enter" && isOpen && filteredOptions[activeIndex]) {
      event.preventDefault();
      choose(filteredOptions[activeIndex]);
    } else if (event.key === "Enter" && isOpen && canCreateOption) {
      event.preventDefault();
      createOption();
    }
    if (event.key === "Escape") {
      setIsOpen(false);
      setQuery(selectedOption?.label || "");
    }
  };

  return (
    <div className="searchableSelect">
      <input
        id={inputId}
        type="text"
        role="combobox"
        autoComplete="off"
        value={query}
        placeholder={placeholder}
        aria-expanded={isOpen}
        aria-controls={listboxId}
        aria-autocomplete="list"
        aria-invalid={invalid}
        onFocus={() => setIsOpen(true)}
        onBlur={() => {
          window.setTimeout(() => {
            setIsOpen(false);
            setQuery(selectedOption?.label || "");
          }, 120);
        }}
        onKeyDown={handleKeyDown}
        onChange={(event) => {
          setQuery(event.target.value);
          setIsOpen(true);
        }}
      />
      <span className="searchIcon" aria-hidden="true">⌕</span>

      {isOpen && (
        <div className="searchOptions" id={listboxId} role="listbox">
          {filteredOptions.length > 0 ? (
            filteredOptions.map((option, index) => (
              <button
                type="button"
                role="option"
                aria-selected={option.value === value}
                className={index === activeIndex ? "isActive" : ""}
                key={option.value}
                onMouseDown={(event) => event.preventDefault()}
                onMouseEnter={() => setActiveIndex(index)}
                onClick={() => choose(option)}
              >
                <span>{highlightMatch(option.label, query)}</span>
                {option.value === value && <strong>✓</strong>}
              </button>
            ))
          ) : (
            <p className="emptyOptions">
              Нічого не знайдено за запитом «{query}»
            </p>
          )}
          {canCreateOption && (
            <button
              type="button"
              className="createOption"
              onMouseDown={(event) => event.preventDefault()}
              onClick={createOption}
            >
              <span>
                <strong>+</strong> {createOptionLabel}: «{normalizedQuery}»
              </span>
            </button>
          )}
        </div>
      )}
    </div>
  );
}

function highlightMatch(label: string, query: string) {
  const normalizedQuery = query.trim().toLocaleLowerCase("uk");
  if (!normalizedQuery) return label;
  const index = label.toLocaleLowerCase("uk").indexOf(normalizedQuery);
  if (index < 0) return label;

  return (
    <>
      {label.slice(0, index)}
      <mark>{label.slice(index, index + query.trim().length)}</mark>
      {label.slice(index + query.trim().length)}
    </>
  );
}
