import * as React from 'react';
import { Resizable } from '../src';
import { style } from './style';

export default { title: 'basic' };

export const Default = () => (
  <Resizable
    style={style}
    defaultSize={{
      width: 200,
      height: 200,
    }}
  >
    001
  </Resizable>
);
