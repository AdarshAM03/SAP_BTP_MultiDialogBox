sap.ui.define([
    "sap/m/MessageToast",
    "sap/ui/model/Filter",         // Add this line
    "sap/ui/model/FilterOperator"  // Add this line
], function (MessageToast, Filter, FilterOperator) {
    'use strict';

    return {
        /**
         * Generated event handler.
         *
         * @param oEvent the event object provided by the event provider.
         */
        onPress: function (oEvent) {
            MessageToast.show("Custom handler invoked.");
        },
        // onSelectionChange: function (oEvent) {

        //     const oView = oEvent.getSource().getParent().getParent().getParent();
        //     const oContext = oView.getBindingContext();
        //     const bookId = oContext.getObject().bookid;

        //     const selectedId = oEvent.getSource().getSelectedKey();
        //     const oModel = oEvent.getSource().getModel();

        //     const oBinding = oModel.bindList("/ChangeLog", null, null, [
        //         new Filter("entityKey", FilterOperator.EQ, bookId),
        //         new Filter("ID", FilterOperator.EQ, selectedId)
        //     ]);

        //     oBinding.requestContexts().then(function (aContexts) {

        //         const results = aContexts.map(ctx => {
        //             const obj = ctx.getObject();

        //             return {
        //                 attribute: obj.attribute,
        //                 changeFrom: obj.valueChangedFrom,
        //                 changeTo: obj.valueChangedTo
        //             };
        //         });

        //         console.log("Formatted Changes:", results);

        //     });

        // }
    };
});
