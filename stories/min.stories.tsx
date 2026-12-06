import * as React from 'react';
import { Resizable } from '../src';
import { style } from './style';

export default { title: 'min' };

export const Height = () => (
  <Resizable
    style={style}
    defaultSize={{
      width: 200,
      height: 200,
    }}
    minHeight="200px"
  >
    001
  </Resizable>
);

export const Width = () => (
  <Resizable
    style={style}
    defaultSize={{
      width: 200,
      height: 200,
    }}
    minWidth="200px"
  >
    001
  </Resizable>
);

export const Percentage = () => (
  <Resizable
    style={style}
    defaultSize={{
      width: 200,
      height: 200,
    }}
    minWidth="30%"
    minHeight="50%"
  >
    001
  </Resizable>
);
