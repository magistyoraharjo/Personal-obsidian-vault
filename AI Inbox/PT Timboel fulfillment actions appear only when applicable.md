# PT Timboel fulfillment actions appear only when applicable

PT Timboel's Sales Order Fulfillment dashboard should always show Refresh but show operational buttons only when they apply. Reservation requires available stock and unplanned demand. Purchase and Manufacture require unplanned demand. Transfer requires safely transferable reserved stock outside the shipping warehouse with no pending transfer. Actions should recheck current state and native Material Request mapping should include only eligible Sales Order rows and quantities.
