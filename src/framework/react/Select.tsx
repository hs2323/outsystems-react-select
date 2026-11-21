/** @jsxImportSource react */
import { useMemo, useState } from "react";
import Select from "react-select";
import type { GroupBase, MultiValue, SingleValue } from "react-select";
import makeAnimated from 'react-select/animated';

type OptionType = { group?: string; label: string; value: string };

interface ReactSelectProps {
  ariaErrormessage?: string;
  ariaInvalid?: "false" | "grammar" | "spelling" | "true" | boolean;
  ariaLabel?: string;
  ariaLabelledby?: string;
  ariaLive?: "assertive" | "off" | "polite";
  autoFocus?: boolean;
  backspaceRemovesValue?: boolean;
  blurInputOnSelect?: boolean;
  captureMenuScroll?: boolean;
  className?: string;
  classNamePrefix?: string;
  closeMenuOnScroll?: boolean;
  closeMenuOnSelect?: boolean;
  controlShouldRenderValue?: boolean;
  defaultInputValue?: string;
  defaultMenuIsOpen?: boolean;
  defaultValue?: OptionType | OptionType[];
  delimiter?: string;
  escapeClearsValue?: boolean;
  form?: string;
  hideSelectedOptions?: boolean;
  id?: string;
  inputId?: string;
  instanceId?: number | string;
  isAnimated?: boolean;
  isClearable?: boolean;
  isDisabled?: boolean;
  isLoading?: boolean;
  isMulti?: boolean;
  isRtl?: boolean;
  isSearchable?: boolean;
  maxMenuHeight?: number;
  menuPlacement?: "auto" | "bottom" | "top";
  menuPosition?: "absolute" | "fixed";
  menuShouldBlockScroll?: boolean;
  menuShouldScrollIntoView?: boolean;
  minMenuHeight?: number;
  name?: string;
  onSelectChange?: string;
  openMenuOnClick?: boolean;
  openMenuOnFocus?: boolean;
  options: OptionType[];
  pageSize?: number;
  required?: boolean;
  tabIndex?: number;
  tabSelectsValue?: boolean;
  unstyled?: boolean;
  value?: OptionType | OptionType[];
}

const ReactSelect: React.FC<ReactSelectProps> = ({
  ariaErrormessage,
  ariaInvalid,
  ariaLabel,
  ariaLabelledby,
  ariaLive,
  autoFocus,
  backspaceRemovesValue,
  blurInputOnSelect,
  captureMenuScroll,
  className,
  classNamePrefix,
  closeMenuOnScroll,
  closeMenuOnSelect,
  controlShouldRenderValue,
  defaultInputValue,
  defaultMenuIsOpen,
  defaultValue,
  delimiter,
  escapeClearsValue,
  form,
  hideSelectedOptions,
  id,
  inputId,
  instanceId,
  isAnimated,
  isClearable,
  isDisabled,
  isLoading,
  isMulti,
  isRtl,
  isSearchable,
  maxMenuHeight,
  menuPlacement,
  menuPosition,
  menuShouldBlockScroll,
  menuShouldScrollIntoView,
  minMenuHeight,
  name,
  onSelectChange,
  openMenuOnClick,
  openMenuOnFocus,
  options,
  pageSize,
  required,
  tabIndex,
  tabSelectsValue,
  unstyled,
  value,
}) => {
  // react-select is controlled through `value`, so the selection is kept in
  // state. When the host (OutSystems) sends a different `value`, the island is
  // re-rendered into the same React root with new props and the state is reset
  // to it. The comparison is by content so a re-render with an equal value does
  // not discard what the user has selected.
  const [selected, setSelected] = useState<
    MultiValue<OptionType> | SingleValue<OptionType> | undefined
  >(value ?? defaultValue);
  const valueKey = JSON.stringify(value ?? null);
  const [previousValueKey, setPreviousValueKey] = useState(valueKey);
  if (valueKey !== previousValueKey) {
    setPreviousValueKey(valueKey);
    setSelected(value ?? null);
  }

  const handleChange = (
    newValue: MultiValue<OptionType> | SingleValue<OptionType>,
  ) => {
    setSelected(newValue);
   
    if (!onSelectChange) return;
    const newValues = Array.isArray(newValue)
      ? newValue
      : newValue
        ? [newValue]
        : [];
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (window as any)[onSelectChange]?.(JSON.stringify(newValues));
  };

  // OutSystems sends a flat list, so the groups are built here from each
  // option's `group`. Groups appear in the order they are first seen, and
  // options without a `group` stay at the top level.
  const groupedOptions = useMemo(() => {
    const result: (OptionType | GroupBase<OptionType>)[] = [];
    const groups = new Map<string, GroupBase<OptionType>>();

    for (const option of options) {
      if (!option.group) {
        result.push(option);
        continue;
      }
      
      let group = groups.get(option.group);
      if (!group) {
        group = { label: option.group, options: [] };
        groups.set(option.group, group);
        result.push(group);
      }
      (group.options as OptionType[]).push(option);
    }

    return result;
  }, [options]);

  const shouldAnimate = useMemo(() => {
    return isAnimated ? makeAnimated() : {};
  }, [isAnimated]);

  return (
    <Select
      aria-errormessage={ariaErrormessage}
      aria-invalid={ariaInvalid}
      aria-label={ariaLabel}
      aria-labelledby={ariaLabelledby}
      aria-live={ariaLive}
      autoFocus={autoFocus}
      backspaceRemovesValue={backspaceRemovesValue}
      blurInputOnSelect={blurInputOnSelect}
      captureMenuScroll={captureMenuScroll}
      className={className}
      classNamePrefix={classNamePrefix}
      closeMenuOnScroll={closeMenuOnScroll}
      closeMenuOnSelect={closeMenuOnSelect}
      components={shouldAnimate}
      controlShouldRenderValue={controlShouldRenderValue}
      defaultInputValue={defaultInputValue}
      defaultMenuIsOpen={defaultMenuIsOpen}
      delimiter={delimiter}
      escapeClearsValue={escapeClearsValue}
      form={form}
      hideSelectedOptions={hideSelectedOptions}
      id={id}
      inputId={inputId}
      instanceId={instanceId}
      isClearable={isClearable}
      isDisabled={isDisabled}
      isLoading={isLoading}
      isMulti={isMulti}
      isRtl={isRtl}
      isSearchable={isSearchable}
      maxMenuHeight={maxMenuHeight}
      menuPlacement={menuPlacement}
      menuPosition={menuPosition}
      menuShouldBlockScroll={menuShouldBlockScroll}
      menuShouldScrollIntoView={menuShouldScrollIntoView}
      minMenuHeight={minMenuHeight}
      name={name}
      onChange={handleChange}
      openMenuOnClick={openMenuOnClick}
      openMenuOnFocus={openMenuOnFocus}
      options={groupedOptions}
      pageSize={pageSize}
      required={required}
      tabIndex={tabIndex}
      tabSelectsValue={tabSelectsValue}
      unstyled={unstyled}
      value={selected}
    />
  );
};

export default ReactSelect;
