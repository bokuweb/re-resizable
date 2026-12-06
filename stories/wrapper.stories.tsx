import * as React from 'react';
import { Resizable } from '../src';
import { style } from './style';

export default { title: 'wrapper' };

export const Default = () => (
  <Resizable
    as="header"
    style={style}
    defaultSize={{
      width: 200,
      height: 300,
    }}
    lockAspectRatio
  >
    This is a "header" element
  </Resizable>
);
