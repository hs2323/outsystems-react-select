import { fireEvent, render, screen } from "@testing-library/react";
import SelectComponent from "../../../src/framework/react/Select";

const options = [
  { label: "Chocolate", value: "chocolate" },
  { label: "Strawberry", value: "strawberry" },
  { label: "Vanilla", value: "vanilla" },
];

afterEach(() => {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  delete (window as any).onSelectChange;
});

test("renders the React Select input", async () => {
  render(<SelectComponent openMenuOnClick={true} options={options} />);

  const input = await screen.findByRole("combobox");

  expect(input).toBeInTheDocument();
});

test("updates the selection and notifies the host on window", async () => {
  const onSelectChange = vi.fn();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  (window as any).onSelectChange = onSelectChange;

  render(
    <SelectComponent
      isMulti={true}
      onSelectChange="onSelectChange"
      options={options}
      value={[options[0]]}
    />,
  );

  fireEvent.keyDown(await screen.findByRole("combobox"), { key: "ArrowDown" });
  fireEvent.click(await screen.findByText("Vanilla"));

  expect(onSelectChange).toHaveBeenCalledWith(
    JSON.stringify([options[0], options[2]]),
  );
  expect(screen.getByText("Chocolate")).toBeInTheDocument();
  expect(screen.getByText("Vanilla")).toBeInTheDocument();
});

test("follows a new value from the host", async () => {
  const { rerender } = render(
    <SelectComponent isMulti={true} options={options} value={[options[0]]} />,
  );
  expect(await screen.findByText("Chocolate")).toBeInTheDocument();

  rerender(
    <SelectComponent isMulti={true} options={options} value={[options[1]]} />,
  );

  expect(await screen.findByText("Strawberry")).toBeInTheDocument();
  expect(screen.queryByText("Chocolate")).not.toBeInTheDocument();
});

test("keeps the user's selection when the host re-renders with an equal value", async () => {
  const { rerender } = render(
    <SelectComponent isMulti={true} options={options} value={[options[0]]} />,
  );

  fireEvent.keyDown(await screen.findByRole("combobox"), { key: "ArrowDown" });
  fireEvent.click(await screen.findByText("Vanilla"));

  rerender(
    <SelectComponent
      isMulti={true}
      options={options}
      value={[{ ...options[0] }]}
    />,
  );

  expect(screen.getByText("Vanilla")).toBeInTheDocument();
});

test("creates a new value and notifies the host when isCreatable is set", async () => {
  const onSelectChange = vi.fn();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  (window as any).onSelectChange = onSelectChange;

  render(
    <SelectComponent
      isCreatable={true}
      onSelectChange="onSelectChange"
      options={options}
    />,
  );

  const input = await screen.findByRole("combobox");
  fireEvent.change(input, { target: { value: "Mint" } });
  fireEvent.click(await screen.findByText('Create "Mint"'));

  expect(onSelectChange).toHaveBeenCalledWith(
    JSON.stringify([{ label: "Mint", value: "Mint", __isNew__: true }]),
  );
});

test("uses the formatCreateLabel template", async () => {
  render(
    <SelectComponent
      formatCreateLabel="Add {inputValue}!"
      isCreatable={true}
      options={options}
    />,
  );

  fireEvent.change(await screen.findByRole("combobox"), {
    target: { value: "Mint" },
  });

  expect(await screen.findByText("Add Mint!")).toBeInTheDocument();
});

test("does not offer creation when isCreatable is not set", async () => {
  render(<SelectComponent options={options} />);

  fireEvent.change(await screen.findByRole("combobox"), {
    target: { value: "Mint" },
  });

  expect(screen.queryByText('Create "Mint"')).not.toBeInTheDocument();
});

test("allows typing when isCreatable is set even if isSearchable is false", async () => {
  render(
    <SelectComponent
      isCreatable={true}
      isSearchable={false}
      options={options}
    />,
  );

  fireEvent.change(await screen.findByRole("combobox"), {
    target: { value: "Mint" },
  });

  expect(await screen.findByText('Create "Mint"')).toBeInTheDocument();
});

test("keeps fixed options when the selection is cleared", async () => {
  const onSelectChange = vi.fn();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  (window as any).onSelectChange = onSelectChange;

  const { container } = render(
    <SelectComponent
      classNamePrefix="s"
      isClearable={true}
      isMulti={true}
      onSelectChange="onSelectChange"
      options={options}
      value={[
        { label: "Chocolate", value: "chocolate" },
        { label: "Vanilla", value: "vanilla", isFixed: true },
      ]}
    />,
  );

  await screen.findByRole("combobox");
  fireEvent.mouseDown(container.querySelector(".s__clear-indicator")!);

  expect(onSelectChange).toHaveBeenCalledWith(
    JSON.stringify([{ label: "Vanilla", value: "vanilla", isFixed: true }]),
  );
  expect(screen.queryByText("Chocolate")).not.toBeInTheDocument();
  expect(container.querySelector(".s__clear-indicator")).toBeNull();
});

test("does not offer removing a fixed option", async () => {
  const { container } = render(
    <SelectComponent
      classNamePrefix="s"
      isMulti={true}
      options={options}
      value={[
        { label: "Vanilla", value: "vanilla", isFixed: true },
        { label: "Chocolate", value: "chocolate" },
      ]}
    />,
  );

  await screen.findByRole("combobox");
  const removes = container.querySelectorAll(".s__multi-value__remove");
  expect(removes[0]).toHaveStyle({ display: "none" });
  expect(removes[1]).not.toHaveStyle({ display: "none" });
});
