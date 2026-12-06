import * as React from 'react';
import { Resizable } from '../src';
import { style } from './style';

export default { title: 'ratio' };

export const Double = () => (
  <Resizable
    style={style}
    resizeRatio={2}
    defaultSize={{
      width: 200,
      height: 200,
    }}
  >
    001
  </Resizable>
);
