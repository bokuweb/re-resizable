import * as React from 'react';
import { Resizable } from '../src';
import { style } from './style';

export default { title: 'max' };

export const Height = () => (
  <Resizable
    style={style}
    defaultSize={{
      width: 200,
      height: 200,
    }}
    maxHeight="400px"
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
    maxWidth="400px"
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
    maxWidth="30%"
    maxHeight="50%"
  >
    001
  </Resizable>
);
