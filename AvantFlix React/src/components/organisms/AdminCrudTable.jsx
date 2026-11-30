import Text from "../atoms/Text";
import Button from "../atoms/Button";

function AdminCrudTable({
  title,
  createButtonLabel,
  onCreate,
  columns = [],
  data = [],
  getRowId = (item) => item.id,
  loading = false,
  loadingMessage = "Cargando registros...",
  emptyMessage = "No hay registros disponibles.",
  onEdit,
  onDelete,
  renderCustomActions,
}) {
  const hasActions = Boolean(onEdit || onDelete || renderCustomActions);
  const totalCols = columns.length + (hasActions ? 1 : 0);

  return (
    <div>
      {(title || createButtonLabel) && (
        <div className="d-flex justify-content-between align-items-center mb-4">
          {title && (
            <Text variant="h2" className="avantflix-section-title mb-0">
              {title}
            </Text>
          )}
          {createButtonLabel && onCreate && (
            <Button
              variant="danger"
              className="avantflix-btn-primary"
              onClick={onCreate}
            >
              {createButtonLabel}
            </Button>
          )}
        </div>
      )}

      <div className="table-responsive">
        <table className="table avantflix-table">
          <thead>
            <tr>
              {columns.map((col, idx) => (
                <th key={col.key || idx}>{col.header}</th>
              ))}
              {hasActions && <th>Acciones</th>}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={totalCols} className="text-center text-muted py-4">
                  {loadingMessage}
                </td>
              </tr>
            ) : data.length === 0 ? (
              <tr>
                <td colSpan={totalCols} className="text-center text-muted py-4">
                  {emptyMessage}
                </td>
              </tr>
            ) : (
              data.map((row) => {
                const rowId = getRowId(row);
                return (
                  <tr key={rowId}>
                    {columns.map((col, idx) => (
                      <td
                        key={col.key || idx}
                        className={col.className}
                        style={col.style}
                      >
                        {col.render ? col.render(row) : row[col.key]}
                      </td>
                    ))}
                    {hasActions && (
                      <td>
                        <div className="d-flex gap-2">
                          {renderCustomActions && renderCustomActions(row)}
                          {onEdit && (
                            <Button
                              variant="outline-light"
                              onClick={() => onEdit(row)}
                            >
                              Editar
                            </Button>
                          )}
                          {onDelete && (
                            <Button
                              variant="danger"
                              onClick={() => onDelete(rowId)}
                            >
                              Eliminar
                            </Button>
                          )}
                        </div>
                      </td>
                    )}
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default AdminCrudTable;
