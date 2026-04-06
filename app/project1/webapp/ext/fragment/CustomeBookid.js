sap.ui.define([
    "sap/ui/comp/valuehelpdialog/ValueHelpDialog",
    "sap/ui/comp/filterbar/FilterBar",
    "sap/ui/model/json/JSONModel"
], function (ValueHelpDialog, FilterBar, JSONModel) {
    "use strict";

    return {
        onOpenConditionDialog: function () {
            if (!this._oVHD) {

                this._oVHD = new ValueHelpDialog({
                    title: "Define Conditions: bookid",
                    supportRanges: true,
                    supportRangesOnly: true,
                    key: "bookid",
                    descriptionKey: "bookid",

                    ok: function () {
                        this._oVHD.close();
                    }.bind(this),

                    cancel: function () {
                        this._oVHD.close();
                    }.bind(this)
                });

                // IMPORTANT: define operators
                this._oVHD.setRangeKeyFields([
                    {
                        label: "Book ID",
                        key: "bookid",
                        type: "string",
                        typeInstance: new sap.ui.model.type.String()
                    }
                ]);
            }
            this._oVHD.open();
        }
    };
});