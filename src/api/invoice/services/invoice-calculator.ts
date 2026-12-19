import commission from "../../commission/controllers/commission";

export default ({ strapi }) => ({

    // ============================
    // Helpers
    // ============================

    async getInvoice(
        invoiceId: number,
        populate: any = {},
        trx?: any,
    ) {

        const invoice = await strapi.entityService.findOne(
            "api::invoice.invoice",
            invoiceId,
            {
                populate,
                ...(trx ? { transacting: trx } : {}),
            } as any
        );

        if (!invoice) {
            throw new Error("Invoice not found.");
        }

        return invoice;

    },

    async getInvoiceProduct(
        invoiceProductId: number,
        populate: any = {},
        trx?: any,
    ) {

        const invoiceProduct = await strapi.entityService.findOne(
            "api::invoice-product.invoice-product",
            invoiceProductId,
            {
                populate,
                ...(trx ? { transacting: trx } : {}),
            } as any
        );

        if (!invoiceProduct) {
            throw new Error("Invoice Product not found.");
        }

        return invoiceProduct;

    },

    async getNCF(
        code: string,
        trx?: any,
    ) {

        const ncfs = await strapi.entityService.findMany(
            "api::ncf.ncf",
            {
                filters: {
                    Code: code,
                },
                limit: 1,
                ...(trx ? { transacting: trx } : {}),
            } as any
        );

        if (!ncfs.length) {
            throw new Error(
                `NCF "${code}" not found.`
            );
        }

        return ncfs[0];

    },

    getNextNCF(
        ncf: any,
    ) {

        const currentValue =
            Number(ncf.CurrentValue);

        const finalValue =
            Number(ncf.FinalValue);

        const nextValue =
            currentValue + 1;

        if (nextValue > finalValue) {
            throw new Error(
                `NCF "${ncf.Code}" has been exhausted.`
            );
        }

        return nextValue;

    },

    async updateNCF(
        ncfId: number,
        currentValue: number,
        trx?: any,
    ) {

        return await strapi.entityService.update(
            "api::ncf.ncf",
            ncfId,
            {
                data: {
                    CurrentValue: currentValue,
                },
                ...(trx ? { transacting: trx } : {}),
            } as any
        );

    },

    async releaseNCF(
        ncf: string,
        trx?: any,
    ) {

        if (!ncf) {
            return;
        }

        const currentNCF =
            Number(
                ncf.replace(/\D/g, "")
            );

        const ncfRecord =
            await strapi.entityService.findMany(
                "api::ncf.ncf",
                {
                    filters: {
                        CurrentValue: currentNCF,
                    },
                    limit: 1,
                    ...(trx ? { transacting: trx } : {}),
                } as any
            );

        if (
            ncfRecord.length > 0 &&
            Number(ncfRecord[0].CurrentValue) === currentNCF
        ) {

            await strapi.entityService.update(
                "api::ncf.ncf",
                ncfRecord[0].id,
                {
                    data: {
                        CurrentValue:
                            currentNCF - 1,
                    },
                    ...(trx ? { transacting: trx } : {}),
                } as any
            );

        }

    },

    async getCustomer(
        customerId: number,
        populate: any = {},
        trx?: any,
    ) {

        const customer = await strapi.entityService.findOne(
            "api::customer.customer",
            customerId,
            {
                populate,
                ...(trx ? { transacting: trx } : {}),
            } as any
        );

        if (!customer) {
            throw new Error("Customer not found.");
        }

        return customer;

    },

    async getProduct(
        productId: number,
        populate: any = {},
        trx?: any,
    ) {

        const product = await strapi.entityService.findOne(
            "api::product.product",
            productId,
            {
                populate,
                ...(trx ? { transacting: trx } : {}),
            } as any
        );

        if (!product) {
            throw new Error("Product not found.");
        }

        return product;

    },

    async getPaymentMethod(
        paymentMethodId: number,
        populate: any = {},
        trx?: any,
    ) {

        const paymentMethod = await strapi.entityService.findOne(
            "api::payment-method.payment-method",
            paymentMethodId,
            {
                populate,
                ...(trx ? { transacting: trx } : {}),
            } as any
        );

        if (!paymentMethod) {
            throw new Error("Payment Method not found.");
        }

        return paymentMethod;

    },

    async getInvoiceDiscount(
        invoiceDiscountId: number | null,
        populate: any = {},
        trx?: any,
    ) {

        if (!invoiceDiscountId) {
            return null;
        }

        const invoiceDiscount = await strapi.entityService.findOne(
            "api::invoice-discount.invoice-discount",
            invoiceDiscountId,
            {
                populate,
                ...(trx ? { transacting: trx } : {}),
            } as any
        );

        if (!invoiceDiscount) {
            throw new Error("Invoice Discount not found.");
        }

        return invoiceDiscount;

    },

    async getWarehouseInventory(
        warehouseId: number,
        productId: number,
        populate: any = {},
        trx?: any,
    ) {

        const warehouseInventory =
            await strapi.entityService.findMany(
                "api::warehouse-inventory.warehouse-inventory",
                {
                    filters: {
                        Warehouse: warehouseId,
                        Product: productId,
                    },
                    populate: {
                        Product: true,
                        Warehouse: true,
                        ...populate,
                    },
                    limit: 1,
                    ...(trx ? { transacting: trx } : {}),
                } as any
            );

        if (!warehouseInventory.length) {
            throw new Error("Warehouse Inventory not found.");
        }

        return warehouseInventory[0];

    },

    async getEmployee(
        employeeId: number,
        populate: any = {},
        trx?: any,
    ) {

        const employee = await strapi.entityService.findOne(
            "api::employee.employee",
            employeeId,
            {
                populate,
                ...(trx ? { transacting: trx } : {}),
            } as any
        );

        if (!employee) {
            throw new Error("Employee not found.");
        }

        return employee;

    },

    async getCommissionType(
        commissionTypeId: number,
        populate: any = {},
        trx?: any,
    ) {

        const commissionType = await strapi.entityService.findOne(
            "api::commission-type.commission-type",
            commissionTypeId,
            {
                populate,
                ...(trx ? { transacting: trx } : {}),
            } as any
        );

        if (!commissionType) {
            throw new Error("Commission Type not found.");
        }

        return commissionType;

    },

    async getCommissionConfiguration(
        commissionTypeId: number,
        populate: any = {},
        trx?: any,
    ) {

        const configurations =
            await strapi.entityService.findMany(
                "api::commission-configuration.commission-configuration",
                {
                    filters: {
                        Commision_Type: commissionTypeId,
                        Active: true,
                    },
                    populate,
                    limit: 1,
                    ...(trx ? { transacting: trx } : {}),
                } as any
            );

        if (!configurations.length) {
            throw new Error(
                "Commission Configuration not found."
            );
        }

        return configurations[0];

    },

    async getCreditNote(
        creditNoteId: number,
        populate: any = {},
        trx?: any,
    ) {

        const creditNote = await strapi.entityService.findOne(
            "api::credit-note.credit-note",
            creditNoteId,
            {
                populate,
                ...(trx ? { transacting: trx } : {}),
            } as any
        );

        if (!creditNote) {
            throw new Error("Credit Note not found.");
        }

        return creditNote;

    },

    async getCreditNoteApplication(
        invoiceId: number,
        creditNoteId: number,
        trx?: any,
    ) {

        const applications = await strapi.entityService.findMany(
            "api::credit-note-application.credit-note-application",
            {
                filters: {
                    Invoice: invoiceId,
                    Credit_Note: creditNoteId,
                },
                limit: 1,
                ...(trx ? { transacting: trx } : {}),
            } as any
        );

        if (!applications.length) {
            throw new Error("Credit Note Application not found.");
        }

        return applications[0];

    },

    async generateInvoiceNumber(
        trx?: any,
    ) {

        let invoiceNumber: string;
        let exists: any[];

        do {

            invoiceNumber = Math.floor(Math.random() * 1e8)
                .toString()
                .padStart(8, "0");

            exists = await strapi.entityService.findMany(
                "api::invoice.invoice",
                {
                    filters: {
                        InvoiceNumber: invoiceNumber,
                    },
                    limit: 1,
                    ...(trx ? { transacting: trx } : {}),
                } as any
            );

        } while (exists.length > 0);

        return invoiceNumber;

    },

    async generateNCF(
        customerRNC: string,
        paymentMethodId: number,
        trx?: any,
    ) {


        let code: string | null = null;

        // Crédito Fiscal
        if (customerRNC !== "" && customerRNC !== undefined) {

            code = "B01";

        }
        // Consumidor Final
        else if (paymentMethodId === 2) {

            code = "B02";

        }

        if (!code) {
            return null;
        }

        const ncf = await this.getNCF(
            code,
            trx
        );

        const nextValue =
            this.getNextNCF(ncf);

        await this.updateNCF(
            ncf.id,
            nextValue,
            trx
        );

        return `${code}${nextValue
            .toString()
            .padStart(8, "0")}`;

    },

    // Helpers temporal, ya despues se elimina al mejorar la estructura para control de inventario, se realizara con otra logica

    async getInvoiceProductsTotalSold(
        productId: number,
        trx?: any,
    ) {

        const invoiceProducts =
            await strapi.entityService.findMany(
                "api::invoice-product.invoice-product",
                {
                    filters: {
                        Product: productId,
                        Invoice: {
                            Status: {
                                $ne: "Canceled",
                            },
                        },
                    },
                    populate: {
                        Invoice: true,
                    },
                    pagination: {
                        pageSize: -1,
                    },
                    ...(trx ? { transacting: trx } : {}),
                } as any
            );

        return invoiceProducts.reduce(
            (sum, item) => sum + Number(item.Quantity),
            0
        );

    },

    async getPurchaseOrderProducts(
        productId: number,
        trx?: any,
    ) {

        return await strapi.entityService.findMany(
            "api::purchase-order-product.purchase-order-product",
            {
                filters: {
                    Product: productId,
                },
                sort: {
                    createdAt: "asc",
                },
                pagination: {
                    pageSize: -1,
                },
                ...(trx ? { transacting: trx } : {}),
            } as any
        );

    },

    async getProductCost(
        productId: number,
        trx?: any,
    ) {

        const purchaseOrderProducts =
            await this.getPurchaseOrderProducts(
                productId,
                trx
            );

        const totalSold =
            await this.getInvoiceProductsTotalSold(
                productId,
                trx
            );

        let totalPurchased = 0;
        let lastCost = 0;

        for (const purchase of purchaseOrderProducts) {

            const quantity =
                Number(purchase.Quantity);

            const price =
                Number(purchase.Price);

            if (
                totalSold - totalPurchased >= quantity
            ) {

                totalPurchased += quantity;
                lastCost = price;

            } else {

                return price;

            }

        }

        return lastCost;

    },

    // ============================
    // Validaciones
    // ============================

    async validateGenerate(data: any, trx?: any) {

        const {
            customerId,
            paymentMethodId,
            invoiceProducts,
            paidWith,
            isPendingInvoice,
            invoiceDiscountId,
        } = data;

        // Cliente
        // if (!customerId) {
        //     throw new Error("Customer is required.");
        // }

        // Método de pago
        if (!paymentMethodId) {
            throw new Error("Payment Method is required.");
        }

        // Productos
        if (!invoiceProducts || invoiceProducts.length === 0) {
            throw new Error("Invoice must contain at least one product.");
        }

        // Validar Customer
        //await this.getCustomer(customerId, {}, trx);

        // Validar Payment Method
        await this.getPaymentMethod(paymentMethodId, {}, trx);

        // Validar Descuento (opcional)
        if (invoiceDiscountId) {
            await this.getInvoiceDiscount(invoiceDiscountId, {}, trx);
        }

        // Validar productos
        for (const item of invoiceProducts) {

            if (!item.productId) {
                throw new Error("Product is required.");
            }

            if (!item.quantity || item.quantity <= 0) {
                throw new Error("Invalid quantity.");
            }

            if (item.price == null || item.price < 0) {
                throw new Error("Invalid product price.");
            }

            await this.getProduct(item.productId, {}, trx);

        }

        // Si no es pendiente, debe tener un monto pagado
        if (!isPendingInvoice && (paidWith == null || paidWith < 0)) {
            throw new Error("Paid amount is required.");
        }

    },

    validatePending(invoice: any) {

        if (!invoice) {
            throw new Error("Invoice not found.");
        }

        if (invoice.Status !== "Pending") {
            throw new Error(
                "Only pending invoices can be completed."
            );
        }

    },

    validateCancel(invoice: any) {

        if (!invoice) {
            throw new Error("Invoice not found.");
        }

        if (invoice.Status === "Canceled") {
            throw new Error("Invoice is already canceled.");
        }

    },


    // ============================
    // Procesos internos
    // ============================

    async createInvoice(data: any, trx?: any) {

        const invoice = await strapi.entityService.create(
            "api::invoice.invoice",
            {
                data: {
                    InvoiceNumber: await this.generateInvoiceNumber(trx),

                    Customer: data.customerId || null,

                    BilledBy: data.billedById,

                    Payment_Method: data.paymentMethodId,

                    Invoice_Discount: data.discountId || null,

                    RNC: data.rnc || null,

                    isRNC: data.rnc ? true : false,

                    NCF: data.ncf,

                    Note: data.note,

                    Shipping: data.shipping || 0,

                    DeliveryMethod: data.deliveryMethod,

                    PaidWith: data.paidWith || 0,

                    Returned: 0,

                    Status: data.isPendingInvoice
                        ? "Pending"
                        : "Paid",

                    Total: 0,

                    Delivery_Info: data.deliveryMethod === "delivery"?{
                        RecipientName: data.deliveryInfo.recipientName,
                        Phone: data.deliveryInfo.phone,
                        Reference: data.deliveryInfo.reference,
                        Note: data.deliveryInfo.note || null
                    }: null,

                    publishedAt: new Date(),
                },
                ...(trx ? { transacting: trx } : {}),
            } as any
        );

        return invoice;

    },

    async createInvoiceProducts(
        invoiceId: number,
        invoiceProducts: any[],
        trx?: any,
    ) {

        const createdProducts = [];

        for (const item of invoiceProducts) {

            const cost =
                await this.getProductCost(
                    item.productId,
                    trx
                );

            const invoiceProduct =
                await strapi.entityService.create(
                    "api::invoice-product.invoice-product",
                    {
                        data: {
                            Invoice: invoiceId,
                            Product: item.productId,
                            Quantity: item.quantity,
                            Price: item.price,
                            Cost: cost,
                            publishedAt: new Date(),
                        },
                        populate: {
                            Product: true,
                        },
                        ...(trx ? { transacting: trx } : {}),
                    } as any
                );

            createdProducts.push(
                invoiceProduct
            );

        }

        return createdProducts;

    },

    async updatePendingInvoice(
        data: any,
        trx?: any,
    ) {

        return await strapi.entityService.update(
            "api::invoice.invoice",
            data.invoiceId,
            {
                data: {
                    NCF: data.ncf,
                    Payment_Method: data.paymentMethodId,
                    Status: "Paid",
                    Note: data.note,
                },
                ...(trx ? { transacting: trx } : {}),
            } as any
        );

    },

    async updateCanceledInvoice(
        data: any,
        trx?: any,
    ) {

        return await strapi.entityService.update(
            "api::invoice.invoice",
            data.invoiceId,
            {
                data: {
                    Status: "Canceled",
                    NCF: null,
                    PaidWith: 0,
                    Total: 0,
                    Note: data.note,
                },
                ...(trx ? { transacting: trx } : {}),
            } as any
        );

    },

    async createExpense(
        invoiceId: number,
        data: any,
        trx?: any,
    ) {
        if (
            !data.expenseAmount ||
            Number(data.expenseAmount) <= 0
        ) {
            return;
        }
        return await strapi.entityService.create(
            "api::expense.expense",
            {
                data: {
                    Type: data.expenseType,
                    Amount: data.expenseAmount,
                    Description: data.expenseDescription,
                    publishedAt: new Date(),
                },
                ...(trx ? { transacting: trx } : {}),
            } as any
        );
    },

    async recalculateInvoiceTotal(
        invoiceId: number,
        trx?: any,
    ) {

        const invoice = await this.getInvoice(
            invoiceId,
            {
                Invoice_Products: true,
                Invoice_Discount: true,
            },
            trx
        );

        // Subtotal
        let subtotal = 0;

        for (const item of invoice.Invoice_Products) {

            subtotal +=
                Number(item.Price) *
                Number(item.Quantity);

        }

        // Descuento
        const discountPercentage =
            invoice.Invoice_Discount?.DiscountPercentage ?? 0;

        const discountAmount =
            subtotal * discountPercentage / 100;

        // Shipping
        const shipping =
            Number(invoice.Shipping ?? 0);

        // Total
        const total =
            subtotal -
            discountAmount +
            shipping;

        // Cambio
        const returned =
            Math.max(
                Number(invoice.PaidWith ?? 0) - total,
                0
            );

        await strapi.entityService.update(
            "api::invoice.invoice",
            invoiceId,
            {
                data: {
                    Total: total,
                    Returned: returned,
                },
                ...(trx ? { transacting: trx } : {}),
            } as any
        );

        return {

            subtotal,

            discountPercentage,

            discountAmount,

            shipping,

            total,

            returned,

        };

    },

    async restoreInventory(
        warehouseId: number,
        invoiceProducts: any[],
        trx?: any,
    ) {

        for (const item of invoiceProducts) {

            await this.updateWarehouseInventory(
                warehouseId,
                item.Product.id,
                Number(item.Quantity),
                trx
            );

        }

    },

    async updateWarehouseInventory(
        warehouseId: number,
        productId: number,
        quantityChange: number,
        trx?: any,
    ) {

        const warehouseInventory =
            await this.getWarehouseInventory(
                warehouseId,
                productId,
                {},
                trx
            );

        const currentQuantity =
            Number(warehouseInventory.Quantity);

        const newQuantity =
            currentQuantity +
            Number(quantityChange);

        if (newQuantity < 0) {
            throw new Error(
                `Insufficient inventory for "${warehouseInventory.Product.Name}".`
            );
        }

        return await strapi.entityService.update(
            "api::warehouse-inventory.warehouse-inventory",
            warehouseInventory.id,
            {
                data: {
                    Quantity: newQuantity,
                },
                ...(trx ? { transacting: trx } : {}),
            } as any
        );

    },

    async calculateCommissionBase(
        invoiceId: number,
        commissionTypeId: number,
        trx?: any,
    ) {

        const invoice = await this.getInvoice(
            invoiceId,
            {
                Customer: true,
                Invoice_Products: true,
            },
            trx
        );

        const commissionType = await this.getCommissionType(
            commissionTypeId,
            {},
            trx
        );

        // TODO:
        // Dependiendo del tipo de comisión,
        // calcular una base diferente.

        let calculationBase = 0;

        for (const item of invoice.Invoice_Products) {

            calculationBase +=
                Number(item.Price) *
                Number(item.Quantity);

        }

        return calculationBase;

    },

    
    async createCommissions(
        invoiceId: number,
        isPendingInvoice: boolean,
        commissions: any[] = [],
        trx?: any,
    ) {

        if (!commissions.length) {
            return;
        }

        // 1. Obtener factura y tipo de cliente
        const invoice = await this.getInvoice(
            invoiceId,
            {
                Customer: true,
            },
            trx
        );

        const customerType = invoice.Customer?.CustomerType;

        if (!customerType) {
            throw new Error(
                `CustomerType not found for Invoice ${invoiceId}`
            );
        }

        const priceType =
            customerType === "Retail"
                ? "Retail"
                : ["Wholesale", "Wholesale_2", "Wholesale_3"].includes(customerType)
                    ? "Wholesale"
                    : null;

        if (!priceType) {
            throw new Error(
                `Unsupported CustomerType: ${customerType}`
            );
        }

        // 2. Crear comisiones
        for (const commission of commissions) {

            let commissionConfiguration: any;

            // 2.1 Si viene configuración desde el frontend
            if (
                commission.commissionConfigurationId !== undefined &&
                commission.commissionConfigurationId !== null && commission.commissionConfigurationId !== ''
            ) {

                commissionConfiguration = await strapi.entityService.findOne(
                    "api::commission-configuration.commission-configuration",
                    commission.commissionConfigurationId,
                    {
                        populate: {
                            Commission_Type: true,
                        },
                        ...(trx ? { transacting: trx } : {}),
                    } as any
                );

                if (!commissionConfiguration) {
                    throw new Error(
                        `Commission_Configuration ${commission.commissionConfigurationId} not found`
                    );
                }

                if (!commissionConfiguration.Active) {
                    throw new Error(
                        `Commission_Configuration ${commission.commissionConfigurationId} is inactive`
                    );
                }

            }

            // 2.2 Si no viene configuración, buscar automáticamente
            else {

                if (!commission.commissionTypeId) {
                    throw new Error(
                        "Commission_Type is required when Commission_Configuration is not provided"
                    );
                }

                const commissionType = await this.getCommissionType(
                    commission.commissionTypeId,
                    {
                        Commission_Configurations: true,
                    },
                    trx
                );

                const matchingConfigurations =
                    (commissionType.Commission_Configurations ?? []).filter(
                        (config: any) =>
                            config.Active === true &&
                            config.PriceType === priceType
                    );

                if (matchingConfigurations.length !== 1) {
                    throw new Error(
                        `Expected exactly one active ${priceType} configuration ` +
                        `for Commission_Type ${commission.commissionTypeId}, ` +
                        `found ${matchingConfigurations.length}`
                    );
                }

                commissionConfiguration = matchingConfigurations[0];
            }

            // 3. Calcular base de comisión
            const commissionTypeId =
            commission.commissionTypeId ??
            commissionConfiguration.Commission_Type?.id;

            if (!commissionTypeId) {
                throw new Error(
                    `Commission_Type not found for Commission_Configuration ${commissionConfiguration.id}`
                );
            }

            const calculationBase =
                await this.calculateCommissionBase(
                    invoiceId,
                    commissionTypeId,
                    trx
            );

            // 4. Crear comisión
            await strapi.entityService.create(
                "api::commission.commission",
                {
                    data: {
                        Invoice: invoiceId,
                        Employees: commission.employeeId,
                        Commission_Configuration: commissionConfiguration.id,
                        CalculationBase: calculationBase,
                        Note: commission.commissionNote,
                        Status: isPendingInvoice ? "pending" : "approved",
                        publishedAt: new Date(),
                    },
                    ...(trx ? { transacting: trx } : {}),
                } as any
            );
        }
    },


    async updateCommissions(
        commissions: any,
        trx?: any,
    ) {

        if (!commissions.length) {
            return;
        }

        for (const commission of commissions) {

            await strapi.entityService.update(
                "api::commission.commission",
                commission.id,
                {
                    data: {
                        Status: "approved",
                    },
                    ...(trx ? { transacting: trx } : {}),
                } as any
            );

        }

    },

    async applyCreditNote(
        invoiceId: number,
        creditNoteId?: number,
        trx?: any,
    ) {

        if (!creditNoteId) {
            return;
        }

        const invoice = await this.getInvoice(
            invoiceId,
            {},
            trx
        );

        const creditNote = await this.getCreditNote(
            creditNoteId,
            {},
            trx
        );

        const remainingAmount =
            Number(creditNote.RemainingAmount);

        if (remainingAmount <= 0) {
            throw new Error(
                "Credit Note has no remaining balance."
            );
        }

        const invoiceTotal =
            Number(invoice.Total);

        const appliedAmount = Math.min(
            invoiceTotal,
            remainingAmount
        );

        await strapi.entityService.create(
            "api::credit-note-application.credit-note-application",
            {
                data: {
                    Invoice: invoiceId,
                    Credit_Note: creditNoteId,
                    AppliedAmount: appliedAmount,
                    publishedAt: new Date(),
                },
                ...(trx ? { transacting: trx } : {}),
            } as any
        );

        await strapi.entityService.update(
            "api::credit-note.credit-note",
            creditNoteId,
            {
                data: {
                    RemainingAmount:
                        remainingAmount - appliedAmount,
                },
                ...(trx ? { transacting: trx } : {}),
            } as any
        );

    },

    // ============================
    // Endpoints
    // ============================

    async generate(data: any) {

        return await strapi.db.connection.transaction(async (trx) => {

            // 1. Validaciones
            await this.validateGenerate(
                data,
                trx
            );

            // 2.1. Crear NCF
            let ncf = null;

            if (data.rnc !== "" || data.paymentMethodId === 2){
                ncf = await this.generateNCF(
                    data.customerRNC,
                    data.paymentMethodId,
                    trx
                );
            }

            // 2. Crear factura
            const invoice = await this.createInvoice(
                {
                    ...data,
                    ncf,
                },
                trx
            );

            // 3. Crear productos de la factura
            await this.createInvoiceProducts(
                invoice.id,
                data.invoiceProducts,
                trx
            );

            // 4. Obtener productos creados
            const invoiceWithProducts = await this.getInvoice(
                invoice.id,
                {
                    Invoice_Products: {
                        populate: {
                            Product: true,
                        },
                    },
                },
                trx
            );

            // 5. Actualizar inventario si la factura no es pending
            if (!data.isPendingInvoice) {
                for (const item of invoiceWithProducts.Invoice_Products) {

                    await this.updateWarehouseInventory(
                        data.warehouseId,
                        item.Product.id,
                        -Number(item.Quantity),
                        trx
                    );
                }
            }
            
            // 6. Crear comisiones
            await this.createCommissions(
                invoice.id,
                data.isPendingInvoice,
                data.commissions,
                trx
            );

            // 7. Recalcular total
            await this.recalculateInvoiceTotal(
                invoice.id,
                trx
            );

            // 8. Aplicar Nota de Crédito
            await this.applyCreditNote(
                invoice.id,
                data.creditNoteId,
                trx
            );

            // 9. Retornar factura completa
            return await this.getInvoice(
                invoice.id,
                {
                    Customer: true,
                    Payment_Method: true,
                    Invoice_Discount: true,
                    Invoice_Products: {
                        populate: {
                            Product: true,
                        },
                    },
                    Delivery_Info: true,
                },
                trx
            );

        });

    },

    async update() {},

    async cancelInvoice(data: any) {

        return await strapi.db.connection.transaction(async (trx) => {

            // 1. Obtener factura
            const invoice = await this.getInvoice(
                data.invoiceId,
                {
                    Invoice_Products: {
                        populate: {
                            Product: true,
                        },
                    },
                },
                trx
            );

            // 2. Validar
            this.validateCancel(invoice);

            // 3. Liberar NCF
            if (invoice.NCF) {

                await this.releaseNCF(
                    invoice.NCF,
                    trx
                );

            }

            // 4. Regresar inventario
            await this.restoreInventory(
                data.warehouseId,
                invoice.Invoice_Products,
                trx
            );

            // 5. Cancelar factura
            await this.updateCanceledInvoice(
                {
                    invoiceId: invoice.id,
                    note: data.note,
                },
                trx
            );

            // 6. Recalcular total
            await this.recalculateInvoiceTotal(
                invoice.id,
                trx
            );

            // 7. Retornar factura
            return await this.getInvoice(
                invoice.id,
                {
                    Customer: true,
                    Payment_Method: true,
                    Invoice_Discount: true,
                    Invoice_Products: {
                        populate: {
                            Product: true,
                        },
                    },
                },
                trx
            );

        });

    },

    async completePending(data: any) {

        return await strapi.db.connection.transaction(async (trx) => {

            // 1. Obtener factura
            const invoice =
                await this.getInvoice(
                    data.invoiceId,
                    {
                        Invoice_Products: {
                            populate: {
                                Product: true,
                            },
                        },
                        Commissions: true
                    },
                    trx
                );

            // 2. Validar estado
            this.validatePending(invoice);

            // 2.1. Crear NCF
            let ncf = null;

            if (invoice.RNC !== "" || data.paymentMethodId === 2){
                ncf = await this.generateNCF(
                    data.customerRNC,
                    data.paymentMethodId,
                    trx
                );
            }

            // 3. Actualizar factura
            await this.updatePendingInvoice(
                {
                    ...data,
                    ncf,
                },
                trx
            );

            await this.updateCommissions(
                [
                    ...invoice.Commissions,
                ],
                trx
            );

            //TODO: Aqui debe actualizar las comisiones.

            // 4. Registrar gasto
            await this.createExpense(
                invoice.id,
                data,
                trx
            );

            // 5. Actualizar inventario
            for (const item of invoice.Invoice_Products) {

                await this.updateWarehouseInventory(
                    data.warehouseId,
                    item.Product.id,
                    -Number(item.Quantity),
                    trx
                );

            }

            // 6. Recalcular total
            await this.recalculateInvoiceTotal(
                invoice.id,
                trx
            );

            // 7. Retornar factura actualizada
            return await this.getInvoice(
                invoice.id,
                {
                    Customer: true,
                    Payment_Method: true,
                    Invoice_Discount: true,
                    Invoice_Products: {
                        populate: {
                            Product: true,
                        },
                    },
                },
                trx
            );

        });

    },

    
    async cancelPending(data: any) {

        return await strapi.db.connection.transaction(async (trx) => {

            // 1. Obtener factura
            const invoice =
                await this.getInvoice(
                    data.invoiceId,
                    {},
                    trx
                );

            // 2. Validar
            this.validatePending(invoice);

            // 3. Registrar gasto (si existe)
            await this.createExpense(
                invoice.id,
                data,
                trx
            );

            // 4. Liberar NCF (por ahora)
            if (invoice.NCF) {

                await this.releaseNCF(
                    invoice.NCF,
                    trx
                );

            }

            // 5. Cancelar factura
            await this.updateCanceledInvoice(
                data,
                trx
            );

            // 6. Retornar factura
            return await this.getInvoice(
                invoice.id,
                {
                    Customer: true,
                    Payment_Method: true,
                    Invoice_Discount: true,
                },
                trx
            );

        });

    },

});