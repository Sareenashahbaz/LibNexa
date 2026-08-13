// Reusable table component.
import "./Table.css";
import Loader from "./Loader";
import EmptyState from "./EmptyState";

function Table({
  columns = [],
  data = [],
  loading = false,
}) {
  if (loading) {
    return <Loader text="Loading data..." />;
  }

  if (!loading && data.length === 0) {
    return (
      <EmptyState
        title="No Data Found"
        message="There is nothing to display."
      />
    );
  }

  return (
    <div className="table-container">

      <table className="custom-table">

        <thead>

          <tr>

            {columns.map((column) => (
              <th key={column.accessor}>
                {column.header}
              </th>
            ))}

          </tr>

        </thead>

        <tbody>

          {data.map((row, rowIndex) => (

            <tr key={rowIndex}>

              {columns.map((column) => (

                <td key={column.accessor}>

                  {column.render
                    ? column.render(row)
                    : row[column.accessor]}

                </td>

              ))}

            </tr>

          ))}

        </tbody>

      </table>

    </div>
  );
}

export default Table;