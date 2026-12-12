import React from 'react';

import { Link } from '../helpers';
import './footer.css';

function Footer(): JSX.Element {
  return (
    <footer className='site-footer'>
      <div className='footer-top'>
        <div className='footer-desc-col'>
          <p className='heilos-footer-brand'>
            <strong>HEILOS Learn</strong> by <strong>HEILOS.TECH</strong>
          </p>
          <p>
            A developer learning platform for coding practice, curriculum study,
            and focused learning sessions.
          </p>
          <p>
            Contact:{' '}
            <a href='mailto:heilos.service.tech@gmail.com'>
              heilos.service.tech@gmail.com
            </a>
          </p>
        </div>
      </div>
      <div className='footer-bottom'>
        <h2 className='col-header'>HEILOS Learn</h2>
        <div className='our-nonprofit'>
          <Link external={false} to='/learn'>
            Curriculum
          </Link>
          <Link external={false} to='/study-planner'>
            Learning Sprint Studio
          </Link>
          <Link
            external={false}
            sameTab={false}
            to='https://github.com/manikanta-67'
          >
            B. Mokshith Manikanta
          </Link>
          <Link
            external={false}
            sameTab={false}
            to='https://github.com/andykthebest-cmyk'
          >
            K. Anirudh
          </Link>
          <Link
            external={false}
            sameTab={false}
            to='https://github.com/hiteshjain-67'
          >
            S. Hitesh Jain
          </Link>
        </div>
      </div>
    </footer>
  );
}

Footer.displayName = 'Footer';
export default Footer;
