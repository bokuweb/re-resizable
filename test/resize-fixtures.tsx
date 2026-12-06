import React from 'react';
import { Resizable, ResizableProps } from '../src';

export function ResizableWithCanceledDrag(props: ResizableProps) {
  return <Resizable {...props} onResizeStart={() => false} />;
}

export function ResizableWithUpdateSize() {
  const resizable = React.useRef<Resizable>(null);

  return (
    <div>
      <button onClick={() => resizable.current?.updateSize({ width: 180, height: 140 })}>Update size</button>
      <Resizable className="resizable" ref={resizable} defaultSize={{ width: 100, height: 100 }} />
    </div>
  );
}
