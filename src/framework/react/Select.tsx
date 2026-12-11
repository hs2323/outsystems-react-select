/** @jsxImportSource react */
import { useMemo, useState } from "react";
import Select from "react-select";
import CreatableSelect from "react-select/creatable";
import type {
  ActionMeta,
  GroupBase,
  MultiValue,
  SingleValue,
  StylesConfig,
} from "react-select";
import makeAnimated from 'react-select/animated';

type OptionType = {
  group?: string;
  isFixed?: boolean;
  label: string;
  value: string;
};

interface ReactSelectProps {
  allowCreateWhileLoading?: boolean;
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
  createOptionPosition?: "first" | "last";
  defaultInputValue?: string;
  defaultMenuIsOpen?: boolean;
  defaultValue?: OptionType | OptionType[];
  delimiter?: string;
  escapeClearsValue?: boolean;
  form?: string;
  formatCreateLabel?: string;
  hideSelectedOptions?: boolean;
  id?: string;
  inputId?: string;
  instanceId?: number | string;
  isAnimated?: boolean;
  isClearable?: boolean;
  isCreatable?: boolean;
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
  allowCreateWhileLoading,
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
  createOptionPosition,
  defaultInputValue,
  defaultMenuIsOpen,
  defaultValue,
  delimiter,
  escapeClearsValue,
  form,
  formatCreateLabel,
  hideSelectedOptions,
  id,
  inputId,
  instanceId,
  isAnimated,
  isClearable,
  isCreatable,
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
    changed: MultiValue<OptionType> | SingleValue<OptionType>,
    actionMeta: ActionMeta<OptionType>,
  ) => {
    let newValue = changed;
    // Fixed options cannot be removed: ignore removing one and keep them when
    // the selection is cleared.
    if (isMulti) {
      if (
        (actionMeta.action === "remove-value" ||
          actionMeta.action === "pop-value") &&
        actionMeta.removedValue?.isFixed
      ) {
        return;
      }
      if (actionMeta.action === "clear") {
        newValue = (Array.isArray(selected) ? selected : []).filter(
          (option: OptionType) => option.isFixed,
        );
      }
    }
    if (Array.isArray(newValue)) {
      newValue = [
        ...newValue.filter((option: OptionType) => option.isFixed),
        ...newValue.filter((option: OptionType) => !option.isFixed),
      ];
    }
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

  // Fixed options are shown without a remove button.
  const fixedStyles = useMemo<StylesConfig<OptionType, boolean>>(
    () => ({
      multiValue: (base, state) =>
        state.data.isFixed ? { ...base, backgroundColor: "gray" } : base,
      multiValueLabel: (base, state) =>
        state.data.isFixed
          ? { ...base, color: "white", fontWeight: "bold", paddingRight: 6 }
          : base,
      multiValueRemove: (base, state) =>
        state.data.isFixed ? { ...base, display: "none" } : base,
    }),
    [],
  );

  // Hide the clear indicator when only fixed options are selected.
  const hasRemovable =
    !Array.isArray(selected) || selected.some((option) => !option.isFixed);

  const createLabel = useMemo(
    () =>
      formatCreateLabel
        ? (inputValue: string) =>
            formatCreateLabel.split("{inputValue}").join(inputValue)
        : undefined,
    [formatCreateLabel],
  );

  const SelectComponent = isCreatable ? CreatableSelect : Select;
  const creatableProps = isCreatable
    ? {
        allowCreateWhileLoading,
        createOptionPosition,
        formatCreateLabel: createLabel,
      }
    : {};

  return (
    <SelectComponent
      {...creatableProps}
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
      isClearable={isClearable && hasRemovable}
      isDisabled={isDisabled}
      isLoading={isLoading}
      isMulti={isMulti}
      isRtl={isRtl}
      isSearchable={isCreatable ? true : isSearchable}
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
      styles={fixedStyles}
      tabIndex={tabIndex}
      tabSelectsValue={tabSelectsValue}
      unstyled={unstyled}
      value={selected}
    />
  );
};

export default ReactSelect;
