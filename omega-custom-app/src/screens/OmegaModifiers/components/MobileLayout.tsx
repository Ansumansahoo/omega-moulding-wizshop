import OrderFields from './OrderFields';
import PriceFooter from './PriceFooter';
import ProductPanel from './ProductPanel';

/** One column. The list of chosen options is left out, as in the prototype. */
const MobileLayout = () => (
  <>
    <div className="omega-body">
      <ProductPanel />
      <OrderFields />
    </div>
    <PriceFooter />
  </>
);

export default MobileLayout;
