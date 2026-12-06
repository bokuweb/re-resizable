import * as React from 'react';
import { Resizable } from '../src';
import { style } from './style';

export default { title: 'auto' };

export const Default = () => (
  <Resizable style={style} onResize={e => console.log(e)}>
    001
  </Resizable>
);

export const Height = () => (
  <Resizable
    style={style}
    defaultSize={{
      width: 200,
      height: 'auto',
    }}
  >
    001
  </Resizable>
);

export const Width = () => (
  <Resizable
    style={style}
    defaultSize={{
      width: 'auto',
      height: 200,
    }}
  >
    001
  </Resizable>
);
