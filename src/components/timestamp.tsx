export function Timestamp() {
    const renderedAt = new Date().toISOString();
    const renderId = crypto.randomUUID();

    return (
        <div className="render-values" data-render-id={renderId} data-rendered-at={renderedAt}>
            <div>
                <span>Rendered at</span>
                <strong>{renderedAt}</strong>
            </div>
            <div>
                <span>Render ID</span>
                <strong>{renderId}</strong>
            </div>
        </div>
    );
}
