import typescript from 'rollup-plugin-typescript2';

export default {
  input: 'src/index.tsx',
  plugins: [typescript({ tsconfig: 'tsconfig.json', tsconfigOverride: { compilerOptions: { declaration: false } } })],
  external: ['react', 'react-dom', 'react/jsx-runtime'],
};
