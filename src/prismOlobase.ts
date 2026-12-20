import type {PrismTheme} from 'prism-react-renderer';

/**
 * Code theme in the brand colours: dark grey background, yellow accents.
 * Used in both light and dark mode, so code always looks the same.
 */
const prismOlobase: PrismTheme = {
  plain: {color: '#E6E6E6', backgroundColor: '#2B2B2B'},
  styles: [
    {types: ['comment', 'prolog', 'doctype', 'cdata'], style: {color: '#8C8C8C', fontStyle: 'italic'}},
    {types: ['punctuation', 'operator'], style: {color: '#B8B8B8'}},
    {types: ['property', 'tag', 'attr-name', 'variable', 'parameter'], style: {color: '#EDBD2B'}},
    {types: ['string', 'char', 'attr-value', 'url', 'inserted'], style: {color: '#F5E1A4'}},
    {types: ['number', 'boolean', 'constant', 'symbol'], style: {color: '#FFB454'}},
    {types: ['keyword', 'atrule', 'selector', 'important'], style: {color: '#FFD666', fontWeight: 'bold'}},
    {types: ['function', 'class-name', 'builtin', 'namespace', 'prefix'], style: {color: '#9FD3C7'}},
    {types: ['regex', 'deleted'], style: {color: '#F28B82'}},
  ],
};

export default prismOlobase;
