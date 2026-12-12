import React from 'react';
import { useTranslation } from 'react-i18next';
import { useFeature } from '@growthbook/growthbook-react';
import { Container, Col, Row, Spacer } from '@freecodecamp/ui';
import BigCallToAction from './big-call-to-action';
import TwoButtonCTA from './two-button-cta';
import CampersImage from './campers-image';
import { SkeletonSprite } from '../../helpers';

function LandingCallToAction(): JSX.Element {
  const showTwoButtonCTA = useFeature('landing-two-button-cta').on;

  return showTwoButtonCTA ? (
    <TwoButtonCTA />
  ) : (
    <BigCallToAction testLabel='landing-top-big-cta' />
  );
}

function LandingTop({ isReady }: { isReady: boolean }): JSX.Element {
  const { t } = useTranslation();

  return (
    <Container
      fluid={true}
      className='landing-top lading-top-c gradient-container'
    >
      <Container fluid={true}>
        <Row className='landing-top-two-column' data-test-label='landing-top'>
          <Spacer size='m' />
          <Col className='landing-top-left'>
            <h1
              id='content-start'
              className='ultra-heading'
              data-test-label='landing-header'
              data-testid='big-heading-1-b'
            >
              {t('landing.big-heading-1-b')}
            </h1>
            <p data-testid='advance-career'>{t('landing.advance-career')}</p>
            <Spacer size='m' />

            {isReady ? (
              <LandingCallToAction />
            ) : (
              <div className='landing-cta-placeholder' aria-hidden='true'>
                <SkeletonSprite />
              </div>
            )}
            <Spacer size='m' />
          </Col>
          <Col className='landing-top-right'>
            <CampersImage />
            <Spacer size='m' />
          </Col>
        </Row>
      </Container>
    </Container>
  );
}

LandingTop.displayName = 'LandingTop';
export default LandingTop;
