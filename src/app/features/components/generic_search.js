import React, { useCallback, useRef } from "react";
import { InputText } from "primereact/inputtext";

const GenericSearch = ({ value, onChange, placeholder = "Search" }) => {
  // Using useRef to store the timeout id
  const debounceTimeout = useRef(null);

  // Debounce function definition
  const debounce = (func, wait) => {
    return function (...args) {
      clearTimeout(debounceTimeout.current);
      debounceTimeout.current = setTimeout(() => {
        func(...args);
      }, wait);
    };
  };

  // Debounced onChange handler
  const debounceOnChange = useCallback(
    debounce((searchValue) => {
      onChange(searchValue);
    }, 500),
    [onChange]
  );

  // Input change handler
  const handleInputChange = (e) => {
    let searchValue = e.target.value;

    // Check if the search value starts with a plus sign followed by digits
    const isPhoneNumberSearch = /^\+\d+/.test(searchValue);
    
    // If it's a phone number search, remove the plus sign for filtering
    if (isPhoneNumberSearch) {
      searchValue = searchValue.replace(/^\+/, ''); // Remove leading plus sign
    }

    debounceOnChange(searchValue); // Call debounced onChange handler
  };

  return (
    <span className="p-input-icon-left">
      <i className="pi pi-search" />
      <InputText
        value={value}
        onChange={handleInputChange}
        placeholder={placeholder}
      />
    </span>
  );
};

export default GenericSearch;
