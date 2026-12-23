import { go } from './navigation';
export default function Link({ href, children, ...rest }) {
  return <a {...rest} href={href} onClick={(e) => { e.preventDefault(); go(href); }}>{children}</a>;
}
