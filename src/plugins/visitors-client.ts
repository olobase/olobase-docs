/** Pages change without loading the site again, so each one is counted here. */
import type {ClientModule} from '@docusaurus/types';

type GoatCounter = {count?: (vars: {path: string; title: string; referrer?: string}) => void};

const counter = () => (window as unknown as {goatcounter?: GoatCounter}).goatcounter;

const visitors: ClientModule = {
  onRouteDidUpdate({location, previousLocation}) {
    if (location.pathname === previousLocation?.pathname) return;
    // With the host, to tell these pages from those of olobase.org.
    const path = window.location.host + (location.pathname.replace(/\/+$/, '') || '/');
    let tries = 0;
    const count = () => {
      const run = counter()?.count;
      // Where the reader came from belongs to the first page only.
      if (run) run({path, title: document.title, ...(previousLocation && {referrer: ''})});
      // The script loads by itself; blockers may stop it.
      else if (tries++ < 20) setTimeout(count, 500);
    };
    // The title follows the page.
    setTimeout(count, 100);
  },
};

export default visitors;
