sap.ui.define([
    "sap/m/MessageToast",
    "sap/ui/core/ValueState",
    "sap/m/Token",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator"
], function (MessageToast, ValueState, Token, Filter, FilterOperator) {
    "use strict";

    return {

        // 🔄 READ DATA: Solves the Async Empty Data Issue
        onModelContextChange: function (oEvent) {
            var oMultiInput = oEvent.getSource();
            var oContext = oMultiInput.getBindingContext();

            // Unbind previous listener to prevent table row recycling glitches
            oMultiInput.unbindProperty("tooltip");

            if (oContext) {
                oMultiInput.bindProperty("tooltip", {
                    path: "MultiVal",
                    formatter: function (sValue) {
                        var bIsActive = oContext.getProperty("IsActiveEntity");
                        var bIsEditable = !bIsActive;

                        // Check current tokens to avoid rebuilding if nothing changed
                        var aTokens = oMultiInput.getTokens();
                        var sCurrentKeys = aTokens.map(function (t) { return t.getKey(); }).join("|");

                        if (sValue === sCurrentKeys && aTokens.length > 0) {
                            if (aTokens[0].getEditable() === bIsEditable) {
                                return sValue ? "Selected: " + sValue.split("|").join(", ") : "No selection";
                            }
                        }

                        // Clear and rebuild visual tokens
                        oMultiInput.removeAllTokens();

                        if (sValue) {
                            var aKeys = sValue.split("|");
                            aKeys.forEach(function (sKey) {
                                if (sKey && sKey.trim() !== "") {
                                    oMultiInput.addToken(new Token({
                                        key: sKey.trim(),
                                        text: sKey.trim(),
                                        editable: bIsEditable
                                    }));
                                }
                            });
                        }

                        return sValue ? "Selected: " + sValue.split("|").join(", ") : "No selection";
                    }
                });
            }
        },

        onValueHelpRequest: function (oEvent) {
            var oMultiInput = oEvent.getSource();
            var oDialog = oMultiInput.getDependents()[0];
            var oInternalList = oDialog.getAggregation("_dialog").getContent()[1];

            var oModel = oMultiInput.getModel();
            if (oModel) {
                oDialog.setModel(oModel);
            }

            var oBinding = oDialog.getBinding("items");
            if (oBinding) {
                oBinding.filter([]);
            }

            // Clear all selections every time dialog opens — no pre-ticking
            oDialog.clearSelection();

            // ─── SELECTION LIMIT + DUPLICATE GUARD ───────────────────────────
            var fnSelectionLimitGuard = function (oEvent) {
                var oItem = oEvent.getParameter("listItem");
                var bSelected = oEvent.getParameter("selected");

                if (!bSelected) return;

                var sSelectedValue = oItem.getTitle();

                // 1. Get already saved tokens from MultiInput
                var aExistingTokens = oMultiInput.getTokens();
                var aExistingValues = aExistingTokens.map(function (oToken) {
                    return oToken.getKey();
                });

                // 2. Block if this value is already saved as a token (covers re-open case)
                if (aExistingValues.includes(sSelectedValue)) {
                    oItem.setSelected(false);
                    MessageToast.show("'" + sSelectedValue + "' is already selected.");
                    return;
                }

                // ✅ FIX: Also block if the same title is already checked inside
                //    the dialog during THIS session (catches first-open duplicates
                //    caused by duplicate list entries with the same title).
                var aDialogSelectedTitles = oDialog.getItems()
                    .filter(function (oDialogItem) {
                        return oDialogItem.getSelected() && oDialogItem !== oItem;
                    })
                    .map(function (oDialogItem) {
                        return oDialogItem.getTitle();
                    });

                if (aDialogSelectedTitles.includes(sSelectedValue)) {
                    oItem.setSelected(false);
                    MessageToast.show("'" + sSelectedValue + "' is already selected.");
                    return;
                }

                // 3. Count items currently checked inside the dialog
                var iDialogSelectedCount = oDialog.getItems().filter(function (o) {
                    return o.getSelected();
                }).length;

                // 4. Total = existing saved tokens + newly checked items in dialog
                var iTotalSelected = aExistingValues.length + iDialogSelectedCount;

                if (iTotalSelected > 30) {
                    oItem.setSelected(false);
                    MessageToast.show(
                        "Maximum 30 values allowed. You have " +
                        aExistingValues.length + " saved and can select " +
                        (30 - aExistingValues.length) + " more."
                    );
                } else {
                    oMultiInput.setValueState(ValueState.None);
                    oMultiInput.setValueStateText("");
                }
            };

            // ─── DETACH STALE LISTENERS ───────────────────────────────────────
            if (oInternalList) {
                if (oDialog._fnSelectionLimitGuard) {
                    oInternalList.detachSelectionChange(oDialog._fnSelectionLimitGuard);
                }

                // Store reference for cleanup on next open
                oDialog._fnSelectionLimitGuard = fnSelectionLimitGuard;
                oInternalList.attachSelectionChange(fnSelectionLimitGuard);
            }

            oDialog.open();
        },

        // SEARCH
        onValueHelpSearch: function (oEvent) {
            var sValue = oEvent.getParameter("value");

            var oFilter = new Filter({
                filters: [
                    new Filter("text", FilterOperator.Contains, sValue)
                ],
                and: false
            });

            var oBinding = oEvent.getSource().getBinding("items");
            oBinding.filter([oFilter]);
        },

        // WRITE DATA (CONFIRM) — merges old tokens with newly selected ones
        onValueHelpConfirm: function (oEvent) {
            var aSelectedContexts = oEvent.getParameter("selectedContexts");
            var oMultiInput = oEvent.getSource().getParent();
            oMultiInput.setValueState(ValueState.None);

            // Build list of newly confirmed keys
            var aNewKeys = aSelectedContexts.map(function (oContext) {
                return oContext.getObject().text;
            });

            // Keep existing tokens that are NOT duplicated in the new selection
            var aExistingTokens = oMultiInput.getTokens().filter(function (oToken) {
                return aNewKeys.indexOf(oToken.getKey()) === -1;
            });

            // Rebuild token list: old (deduped) + new
            oMultiInput.removeAllTokens();
            var aAllValues = [];

            aExistingTokens.forEach(function (oToken) {
                oMultiInput.addToken(new Token({
                    key: oToken.getKey(),
                    text: oToken.getText()
                }));
                aAllValues.push(oToken.getKey());
            });

            aSelectedContexts.forEach(function (oContext) {
                var sText = oContext.getObject().text;
                oMultiInput.addToken(new Token({
                    key: sText,
                    text: sText
                }));
                aAllValues.push(sText);
            });

            // Write merged value back to model
            var oCtx = oMultiInput.getBindingContext();
            if (oCtx) {
                oCtx.setProperty("MultiVal", aAllValues.join("|"));
            }
        },

        // REMOVE TOKEN
        onTokenUpdate: function (oEvent) {
            if (oEvent.getParameter("type") === "removed") {
                var oMultiInput = oEvent.getSource();
                var aRemovedTokens = oEvent.getParameter("removedTokens");

                var aRemainingTokens = oMultiInput.getTokens().filter(function (oToken) {
                    return aRemovedTokens.indexOf(oToken) === -1;
                });

                var aValues = aRemainingTokens.map(function (oToken) {
                    return oToken.getKey();
                });

                var oCtx = oMultiInput.getBindingContext();
                if (oCtx) {
                    oCtx.setProperty("MultiVal", aValues.join("|"));
                }

                if (aRemainingTokens.length <= 30) {
                    oMultiInput.setValueState(ValueState.None);
                }
            }
        }
    };
});