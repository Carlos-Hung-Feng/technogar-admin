import type { Schema, Attribute } from '@strapi/strapi';

export interface InvoiceDeliveryInfo extends Schema.Component {
  collectionName: 'components_invoice_delivery_infos';
  info: {
    displayName: 'delivery-info';
    icon: 'pinMap';
    description: '';
  };
  attributes: {
    RecipientName: Attribute.String;
    Phone: Attribute.String;
    Reference: Attribute.Text;
    Note: Attribute.String;
  };
}

declare module '@strapi/types' {
  export module Shared {
    export interface Components {
      'invoice.delivery-info': InvoiceDeliveryInfo;
    }
  }
}
