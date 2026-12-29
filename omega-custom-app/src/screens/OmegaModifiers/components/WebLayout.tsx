import OrderFields from './OrderFields';
import PriceFooter from './PriceFooter';
import ProductPanel from './ProductPanel';

const WebLayout = () => (
  <>
    <div className="omega-body">
      <ProductPanel />
      <OrderFields />
    </div>
    <PriceFooter />
  </>
);

export default WebLayout;
