import * as React from 'react';
import { Resizable } from '../src';
import { style } from './style';

export default { title: 'aspect' };

export const Default = () => (
  <Resizable
    style={style}
    defaultSize={{
      width: 200,
      height: 300,
    }}
    lockAspectRatio
  >
    001
  </Resizable>
);
