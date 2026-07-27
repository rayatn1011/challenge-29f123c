import { productTableColumnKeys, productTableColumnWidths } from "./product-table-columns";

export function ProductTableColumnGroup() {
  return (
    <colgroup>
      {productTableColumnKeys.map((column) => (
        <col key={column} style={{ width: productTableColumnWidths[column] }} />
      ))}
    </colgroup>
  );
}
