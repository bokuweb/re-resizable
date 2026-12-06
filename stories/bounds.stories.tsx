import * as React from 'react';
import { Resizable } from '../src';
import { style } from './style';

export default { title: 'bounds' };

export const Parent = () => (
  <Resizable
    style={style}
    defaultSize={{
      width: 200,
      height: 200,
    }}
    bounds="parent"
  >
    001
  </Resizable>
);

export const Window = () => (
  <Resizable
    style={style}
    defaultSize={{
      width: 200,
      height: 200,
    }}
    bounds="window"
  >
    001
  </Resizable>
);
