import React from 'react';
import { Resizable, ResizableProps, ResizeCallback } from '../src';

export function ResizableWithCanceledDrag(props: ResizableProps) {
  return <Resizable {...props} onResizeStart={() => false} />;
}

export function ResizableWithUpdateSize(props: ResizableProps) {
  const resizable = React.useRef<Resizable>(null);

  return (
    <div>
      <button onClick={() => resizable.current?.updateSize({ width: 180, height: 140 })}>Update size</button>
      <Resizable {...props} className="resizable" ref={resizable} defaultSize={{ width: 100, height: 100 }} />
    </div>
  );
}

export function FloatingResizable() {
  const initialLeft = 150;
  const [left, setLeft] = React.useState(initialLeft);

  return (
    <Resizable
      style={{ position: 'absolute', left, top: 50 }}
      defaultSize={{ width: 100, height: 100 }}
      handleClasses={{ left: 'left-handle' }}
      onResize={(_, __, element, delta) => {
        element.dataset.callbackWidth = String(element.clientWidth);
        setLeft(initialLeft - delta.width);
      }}
    />
  );
}

export function ControlledResizable() {
  const [size, setSize] = React.useState({ width: 100, height: 80 });

  return (
    <div style={{ width: 240 }}>
      <Resizable
        className="panel"
        size={size}
        handleClasses={{ right: 'right-handle' }}
        handleComponent={{
          right: (
            <button
              type="button"
              aria-label="Expand panel"
              onDoubleClick={() => setSize(current => ({ ...current, width: 240 }))}
              style={{ width: '100%', height: '100%', padding: 0 }}
            />
          ),
        }}
        onResizeStop={(_, __, ___, delta) => {
          setSize(current => ({ width: current.width + delta.width, height: current.height + delta.height }));
        }}
      />
    </div>
  );
}

export function ResizableInsideClickableParent({
  onClick,
  onResizeStop,
}: {
  onClick: React.MouseEventHandler<HTMLDivElement>;
  onResizeStop: ResizeCallback;
}) {
  return (
    <div
      onClick={onClick}
      onMouseDownCapture={event => {
        if (event.target instanceof HTMLButtonElement) {
          event.stopPropagation();
        }
      }}
      style={{ width: 280, height: 200, padding: 20 }}
    >
      <Resizable
        className="panel"
        defaultSize={{ width: 100, height: 80 }}
        handleClasses={{ right: 'right-handle' }}
        onResizeStop={onResizeStop}
      >
        <button type="button">Activate parent</button>
      </Resizable>
    </div>
  );
}
