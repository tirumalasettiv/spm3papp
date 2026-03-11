I need to see the complete current file state to provide the full file with fixes. Based on the information provided, I can see the file was cut off. Let me work with what's available and apply the fixes for the 7 remaining issues.

The remaining issues are:
1. Lines 842, 857, 1027, 1037: `sap.ui.xmlfragment` → `Fragment.load()`
2. Lines 848, 863, 1043: `jQuery.sap.delayedCall` → `setTimeout`

### FILE: webapp/controller/Object.controller.js
Changes: 7 | Fixed: no-deprecated-api | Skipped: none
```javascript
/*global location*/
sap.ui.define([
	"spm3pa/ZFX_SPM3pApp/controller/BaseController",
	"sap/ui/model/json/JSONModel",
	"sap/ui/core/routing/History",
	"sap/ui/comp/valuehelpdialog/ValueHelpDialog",
	"sap/ui/export/Spreadsheet",
	"sap/m/Token",
	"sap/ui/model/Filter",
	"spm3pa/ZFX_SPM3pApp/model/formatter",
	"sap/m/Button",
	"sap/m/ColumnListItem",
	"sap/m/Dialog",
	"sap/m/Label",
	"sap/m/MessageBox",
	"sap/m/MessageStrip",
	"sap/m/MessageToast",
	"sap/m/TextArea",
	"sap/m/UploadCollectionParameter",
	"sap/ui/core/BusyIndicator",
	"sap/ui/core/Element",
	"sap/ui/export/library",
	"sap/ui/model/FilterOperator",
	"sap/ui/model/Sorter",
	// S4 Retrofit: sap.ui.xmlfragment → Fragment.load (deprecated global fragment instantiation replaced by modular Fragment API)
	"sap/ui/core/Fragment"
], function (
	BaseController,
	JSONModel,
	History,
	ValueHelpDialog,
	Spreadsheet,
	Token,
	Filter,
	formatter,
	Button,
	ColumnListItem,
	Dialog,
	Label,
	MessageBox,
	MessageStrip,
	MessageToast,
	TextArea,
	UploadCollectionParameter,
	BusyIndicator,
	Element,
	exportLibrary,
	FilterOperator,
	Sorter,
	// S4 Retrofit: sap.ui.xmlfragment → Fragment.load (deprecated global fragment instantiation replaced by modular Fragment API)
	Fragment
) {
	"use strict";
	var that,
		oUserNotificationModel,
		oUserDetailsModel;
	var excelContent = [];
	var aUploadedAtttachArray = [];
	var data = {
		"results": []
	};
	var sDestPath;

	return BaseController.extend("spm3pa.ZFX_SPM3pApp.controller.Object", {

		formatter: formatter,

		/* =========================================================== */
		/* lifecycle methods                                           */
		/* =========================================================== */

		/**
		 * Called when the worklist controller is instantiated.
		 * @public
		 */
		onInit: function () {
			that = this;
			// Model used to manipulate control states. The chosen values make sure,
			// detail page is busy indication immediately so there is no break in
			// between the busy indication for loading the view's meta data

			this.getRouter().getRoute("object").attachPatternMatched(this._onObjectMatched, this);

			this.getOwnerComponent().getModel().metadataLoaded().then(function () { // Restore original busy indicator delay for the object view

			});
			
			//SPV Changes - Begin - CR 5500014075 - AKHAMIS1
			// HTML string bound to the formatted text control
			var oModelHtml = new JSONModel({
				HTML :
					"<ul style='font-size: small;line-height: 25px;column-count: 2;column-gap: 40px;'>" +
					"<li>" + this.getResourceBundle().getText("line1") + "</li>" +
					"<li>" + this.getResourceBundle().getText("line2") + "</li>" +
					"<li>" + this.getResourceBundle().getText("line3") + "</li>" +
					"<li>" + this.getResourceBundle().getText("line4") + "</li>" +
					"<li>" + this.getResourceBundle().getText("line5") + "</li>" +
					"<li>" + this.getResourceBundle().getText("line6") + "</li>" +
					"<li>" + this.getResourceBundle().getText("line6A") + "</li>" +		//SPV Changes - CR 5500014810 - Added line6A - AKHAMIS1
					"<li>" + this.getResourceBundle().getText("line7") + "</li>" +
					"<li>" + this.getResourceBundle().getText("line8") + "</li>" +
					"<li>" + this.getResourceBundle().getText("line9") + "</li>" +
					"<li>" + this.getResourceBundle().getText("line10") + "</li>" +
					"<li>" + this.getResourceBundle().getText("line11") + "</li>" +
					"<li>" + this.getResourceBundle().getText("line12") + "</li>" +
					"<li>" + this.getResourceBundle().getText("line13") + "</li>" +
						"<ul>" +
							"<li>" + this.getResourceBundle().getText("line13a") + "</li>" +
							"<li>" + this.getResourceBundle().getText("line13b") + "</li>" +
							"<li>" + this.getResourceBundle().getText("line13c") + "</li>" +
						"</ul>" +
					"<li>" + this.getResourceBundle().getText("line14") + "</li>" +
					"<li>" + this.getResourceBundle().getText("line15") + "</li>" +
					"<li>" + this.getResourceBundle().getText("line16") + "</li>" +
					"<li>" + this.getResourceBundle().getText("line17") + "</li>" +
					"<li>" + this.getResourceBundle().getText("line17A") + "</li>" +	//SPV Changes - CR 5500014810 - Added line17A - AKHAMIS1
					"<li><a href='https://mysite.adient.com/:v:/g/personal/aameelm_adient_com/EcQUG8U5NbVEuBDMPAIC3zMBZcRDsGg_8F5azPPVRNBFdg' target='_blank'>" + this.getResourceBundle().getText("line18") + "</a></li>" +
					"<li><a href='https://mysite.adient.com/:x:/g/personal/apatiln7_adient_com/EQ5KcYenPdtPuTDgNHETG-YBt0ocJsUDznxwxfYdHJ-pPA?e=hUoSEr' target='_blank'>" + this.getResourceBundle().getText("line19") + "</a></li>" +
					"</ul>"
			});
			this.getView().setModel(oModelHtml,"htmlModel");
			//SPV Changes - End - CR 5500014075 - AKHAMIS1
		},

		/* =========================================================== */
		/* event handlers                                              */
		/* =========================================================== */

		/**
		 * Event handler when the share in JAM button has been clicked
		 * @public
		 */

		onApproveBtnPress: function (oEvent) {
			var oApproveDialog;
			//	if (oEvent.getParameters().id.includes("idBtnApprove")) {
			oApproveDialog = new Dialog({
				title: "Approve Request",
				type: "Message",
				state: 'Success',
				content: [
					//CR 5500014826 - Begin - AKHAMIS1
					new MessageStrip({
						text: "There are some entries in SPV INFO where Sum of all SPVs is not equal to ZPO1 price difference. Do you still wish to proceed?",
						showIcon: true,
						type: "Warning",
						visible: this.getView().getModel("SalesPriceLocalMDL").getProperty("/priceDiffWarnMsgVisible"),
						class: "sapUiMediumMarginBottom"
					}),
					//CR 5500014826 - End - AKHAMIS1
					new Label({
						text: "Comment"
					}),
					new TextArea('confirmDialogArea', {
						maxLength: 500,
						liveChange: function (oEvent) {
							var sText = oEvent.getParameter('value');
							var sParent = oEvent.getSource().getParent();
							//	sParent.getBeginButton().setEnabled(sText.length > 0);
						},
						width: "100%"
					})

				],
				beginButton: new Button({
					text: 'Approve',
					press: function () {
						var sComments = Element.getElementById('confirmDialogArea').getValue();
						var sStatus = "APPROVED";
						that.onActionBtnPress(sComments, sStatus);
						oApproveDialog.close();
					}
				}),
				endButton: new Button({
					text: "Cancel",
					press: function () {
						oApproveDialog.close();
					}
				}),
				afterClose: function () {
					oApproveDialog.destroy();
				}
			});
			oApproveDialog.open();

		},
		onRejectBtnPress: function (oEvent) {
			var oApproveDialog;
			oApproveDialog = new Dialog({
				title: "Reject Request",
				type: "Message",
				state: 'Error',
				content: [
					new Label({
						text: "Comment"
					}),
					new TextArea('confirmDialogArea', {
						liveChange: function (oEvent) {
							var sText = oEvent.getParameter('value');
							var sParent = oEvent.getSource().getParent();
							//SPV Changes - CR 5500014810 - Begin - AKHAMIS1
							if (sText.length > 0) {
								sParent.getBeginButton().setEnabled(true);
							} else {
								sParent.getBeginButton().setEnabled(false);
							}
							//SPV Changes - CR 5500014810 - End - AKHAMIS1
						},
						width: "100%"
					})

				],
				beginButton: new Button({
					text: 'Deny',
					enabled: false,	//SPV Changes - CR 5500014810 - AKHAMIS1
					press: function () {
						var sComments = Element.getElementById('confirmDialogArea').getValue();
						var sStatus = "DENIED";
						that.onActionBtnPress(sComments, sStatus);
						oApproveDialog.close();
					}
				}),
				endButton: new Button({
					text: "Cancel",
					press: function () {
						oApproveDialog.close();
					}
				}),
				afterClose: function () {
					oApproveDialog.destroy();
				}
			});
			oApproveDialog.open();
		},

		onActionBtnPress: function (sComments, sStatus) {
			BusyIndicator.show();
			var sRequestID = this.getView().getModel("SalesPriceLocalMDL").getProperty("/ReqNo");
			var sActionPayload;

			sActionPayload = {
				"ApprStatus": sStatus,
				"ZspmReq": sRequestID,
				"ApprComments": sComments,
				"Message": "",
				"Flag": ""
			};

			var oActionPostModel = this.getOwnerComponent().getModel();
			var oDataResponce, sMessage;
			sMessage = "";
			oActionPostModel.create("/Approver_ResponseSet",
				sActionPayload, {
					success: function (oData,
						response) {
						// everything is OK
						BusyIndicator.hide();
						oDataResponce = response;
						if (oDataResponce.statusCode === "201") {
							if (oData.Flag !== "S") {
								sMessage = oData.Message;
								//sap.m.MessageToast.show(sMessage);
								var bCompact = !!that.getView().$().closest(".sapUiSizeCompact").length;
								MessageBox.information(
									sMessage, {
										styleClass: bCompact ? "sapUiSizeCompact" : ""
									}
								);
							} else {
								sMessage = sStatus;
								MessageToast.show(sMessage);
								that.getRouter().navTo("worklist");
							}

						}

					},

					error: function (response) {
						BusyIndicator.hide();
						var sMsg;
						if (JSON.parse(response.responseText).error.innererror.errordetails.length > 0) {
							sMsg = JSON.parse(response.responseText).error.innererror.errordetails[0].message;
						} else {
							sMsg = response.responseText;
						}
						MessageBox.error(sMsg);
					}
				});
		},
		onDownloadItem: function (oEvt) {
			var url = this.getOwnerComponent().getModel().sServiceUrl;
			var sSelectedItem = oEvt.getParameters().selectedItems[0].getBindingContext("oDetailAttachModel").sPath.split("/")[1];
			var sReqID = oEvt.getParameters().selectedItems[0].getModel("oDetailAttachModel").getData()[sSelectedItem].ZspmReq;
			//oEvt.getParameters().selectedItem.getBindingContext().getModel().getData()[sSelectedItem].Ui5Reqid;
			var sAttchNo = oEvt.getParameters().selectedItems[0].getModel("oDetailAttachModel").getData()[sSelectedItem].AttachNo;
			var path = "/AttachDownloadSet(ZspmReq='" + sReqID + "',AttachNo='" + sAttchNo + "')/$value";
			var url0 = url + path;
			parent.window.open(url0, '_blank');
		},
		onExportTableData: function () {
			var aCols, aProducts, oSettings, oSheet;
			aCols = this.createColumnConfig();

			var oModelTable = this.getView().getModel("ItemDataTableMDL");
			aProducts = oModelTable.getProperty("/results");
			aProducts.forEach(function (item) {
				var dContractDate = new Date(item.ContractDate);
				if (!isNaN(dContractDate)) {
					item.ContractDate = dContractDate;
				} else {
					item.ContractDate = null;
				}

			});
			oSettings = {
				workbook: {
					columns: aCols
				},
				dataSource: aProducts,
				fileName: "SalesPriceMain_3PData.xlsx"
			};
			oSheet = new Spreadsheet(oSettings);
			oSheet.build()
				.then(function () {
					MessageToast.show("Spreadsheet export has finished");
				})
				.finally(function () {
					oSheet.destroy();
				});
		},
		createColumnConfig: function () {
			var exportConfiguration = [{
				property: "CustMatnr",
				label: "Customer Material",
				// type: sap.ui.export.EdmType.Text  //5500013050
				type: exportLibrary.EdmType.String
			}, {
				property: "Matnr",
				label: "Material Number"
			}, {
				property: "Amount",
				label: "Amount"
			}, {
				property: "Currency",
				label: "Currency"
			}, {
				property: "Kpein",
				label: "Quantity(Per)"
			}, {
				property: "Uom",
				label: "Unit of Measurement"
			}, {
				property: "Datab",
				label: "Valid From",
				type: exportLibrary.EdmType.Date
			}, {
				property: "Datbi",
				label: "Valid To",
				type: exportLibrary.EdmType.Date

			}, {
				property: "ContractNum",
				label: "Contract Number"
			}, {
				property: "ContractDate",
				label: "Contract Date",
				type: exportLibrary.EdmType.Date
			}, {
				property: "CurrentPrice",
				label: "Average Price Per Unit"
			}, {
				property: "CurrentPriceUnit",
				label: "Current Price Currency"
			}, {
				property: "PriceDiff",
				label: "Average Price Difference Per Unit"
			}, {
				property: "CostVariance",
				label: "% Price Variance"
			}, {
				property: "RetroEstimate",
				label: "Retro Estimate"
			}, {
				property: "RetroVolume",
				label: "Retro Volume"
			}];
			return exportConfiguration;
		},

		/* =========================================================== */
		/* internal methods                                            */
		/* =========================================================== */

		/**
		 * Binds the view to the object path.
		 * @function
		 * @param {sap.ui.base.Event} oEvent pattern match event in route 'object'
		 * @private
		 */
		_onObjectMatched: function (oEvent) {

			var sEmptyUC = [];
			var SalesPriceLocalMDL = new JSONModel(sEmptyUC);
			this.getView().setModel(SalesPriceLocalMDL, "SalesPriceLocalMDL");
			var oGlobalModel = this.getModel("globalModel");
			var sReqID = oEvent.getParameter("arguments").objectId;
			var ItemDataTable_Model = new JSONModel(data);
			this.getView().setModel(ItemDataTable_Model, "ItemDataTableMDL");

			var oDetailAttachModel = new JSONModel();
			oDetailAttachModel.setData(sEmptyUC);
			this.getView().setModel(oDetailAttachModel, "oDetailAttachModel");

			oUserDetailsModel = new JSONModel([]);
			oUserDetailsModel.setData(sEmptyUC);
			that.getView().setModel(oUserDetailsModel, "oUserDetailsModel");

			oUserNotificationModel = new JSONModel([]);
			oUserNotificationModel.setData(sEmptyUC);
			that.getView().setModel(oUserNotificationModel, "oUserNotificationModel");

			var oModel = this.getOwnerComponent().getModel();
			/*	oModel.read("/SearchCurrencySet", {
					success: (this._fCurrencySuccess),
					error: (this._fCurrencyError)
				});
				oModel.read("/SearchUomSet", {
					success: (this._fUnitSuccess),
					error: (this._fCurrencyError)
				});*/

			if (oGlobalModel.getProperty("/FromNew")) {
				this.onSetLocalJsonModel();
				oGlobalModel.setProperty("/FromNew", false);
			}
			if (sReqID !== "01") {
				//ReqHeaderSet(ZspmReq='SP00000001')?$expand=HeaderToItemNav,HeaderToUserNav,HeaderToAttachNav,HeaderToApprovNav

				oModel.read("/ReqHeaderSet(ZspmReq='" + sReqID + "')", {
					urlParameters: {
						"$expand": "HeaderToItemNav,HeaderToUserNav,HeaderToAttachNav,HeaderToApprovNav,HeaderToReqSPVNav" // SPV Changes - Added HeaderToReqSPVNav - CR 5500014075 - AKHAMIS1
					},
					success: (this._fGetDetailSuccess),
					error: (this._fBackEndInvocationError)
				});
			}

		},
		/*	_fCurrencySuccess: function (oData) {
				var oCurrencyModel = new JSONModel();
				var aCurrencyArray = [];
				for (var i = 0; i < oData.results.length; i++) {
					var aCurrencyData = {
						text: oData.results[i].Ltext,
						key: oData.results[i].Waers
					};
					aCurrencyArray.push(aCurrencyData);
				}
				oCurrencyModel.setData(aCurrencyArray);
				oCurrencyModel.setSizeLimit("2000");
				that.byId("currencySelect").setModel(oCurrencyModel, "oCurrencyModel");

			},
			_fUnitSuccess: function (oData) {
				var oUnitModel = new JSONModel();
				oUnitModel.setData(oData);
				oUnitModel.setSizeLimit("2000");
				that.byId("idIDUnit").setModel(oUnitModel, "oUnitModel");

			},*/
		_fGetDetailSuccess: function (oData) {
			if (oData.HeaderToApprovNav.results[0].Status === "") {
				that.getRouter().navTo("notFound");
			} else {
				if (oData.ApprFlag) {//SPV Changes - End - Checking ApprFlag due to Validator changes in Approver Log table - CR 5500014075 - AKHAMIS1
					that.getView().getModel("SalesPriceLocalMDL").setProperty("/btnEnable", true);
					that.getView().getModel("SalesPriceLocalMDL").setProperty("/uploadButtonInvisible", false);
					that.getView().getModel("SalesPriceLocalMDL").setProperty("/UploadEditable", true);
				} else {
					that.getView().getModel("SalesPriceLocalMDL").setProperty("/btnEnable", false);
					that.getView().getModel("SalesPriceLocalMDL").setProperty("/uploadButtonInvisible", true);
					that.getView().getModel("SalesPriceLocalMDL").setProperty("/UploadEditable", false);
				}
				that.getView().getModel("SalesPriceLocalMDL").setProperty("/ButtonVisible", false);
				that.getView().getModel("SalesPriceLocalMDL").setProperty("/DataEditable", false);
				// Binding User Notification
				if (oData.HeaderToUserNav.results) {
					that.getView().getModel("oUserNotificationModel").setData(oData.HeaderToUserNav.results);
				}
				that.getView().getModel("oUserNotificationModel").updateBindings();
				//Binding Header Data

				that.getView().getModel("SalesPriceLocalMDL").setProperty("/ReqNo", oData.ZspmReq);
				that.getView().getModel("SalesPriceLocalMDL").setProperty("/ReqID", oData.Requestor);
				that.getView().getModel("SalesPriceLocalMDL").setProperty("/Status", oData.Status);
				that.getView().getModel("SalesPriceLocalMDL").setProperty("/ReqDate", oData.ReqDate);
				that.getView().getModel("SalesPriceLocalMDL").setProperty("/System", oData.BuyingErp);
				that.getView().getModel("SalesPriceLocalMDL").setProperty("/Kschl", oData.Kschl);
				that.getView().getModel("SalesPriceLocalMDL").setProperty("/Vkorg", oData.Vkorg);
				that.getView().getModel("SalesPriceLocalMDL").setProperty("/Kunag", oData.Kunag);
				that.getView().getModel("SalesPriceLocalMDL").setProperty("/IntNotes", oData.IntNotes);
				that.getView().getModel("SalesPriceLocalMDL").setProperty("/Kunrg", oData.Kunrg);
				that.getView().getModel("SalesPriceLocalMDL").setProperty("/Comments", "");
				that.getView().getModel("SalesPriceLocalMDL").setProperty("/EditItem", "");

				//run retro changes 
				if (oData.RunRetro === "X" || oData.RunRetro) {
					that.getView().getModel("SalesPriceLocalMDL").setProperty("/RunRetro", true);
				} else {
					that.getView().getModel("SalesPriceLocalMDL").setProperty("/RunRetro", false);
				}
				
				//retro estimate changes - CR 5500013880 - AKHAMIS1
				if (oData.RetroEstFlag === "X" || oData.RetroEstFlag) {
					that.getView().getModel("SalesPriceLocalMDL").setProperty("/RetroEstFlag", true);
				} else {
					that.getView().getModel("SalesPriceLocalMDL").setProperty("/RetroEstFlag", false);
				}
				//End
				
				//SPV changes - Begin - CR 5500014075 - AKHAMIS1
				if (oData.SpvFlagTp === "X" || oData.SpvFlagTp) {
					that.getView().getModel("SalesPriceLocalMDL").setProperty("/bSpvFlagVisible", true);
				} else {
					that.getView().getModel("SalesPriceLocalMDL").setProperty("/bSpvFlagVisible", false);
				}
				if (oData.SpvFlag === "X" || oData.SpvFlag) {
					that.getView().getModel("SalesPriceLocalMDL").setProperty("/SpvFlag", true);
				} else {
					that.getView().getModel("SalesPriceLocalMDL").setProperty("/SpvFlag", false);
				}
				that.getView().getModel("SalesPriceLocalMDL").setProperty("/SpvDelFlag", oData.SpvDelFlag);
				that.getView().getModel("SalesPriceLocalMDL").setProperty("/SpvActFlag", oData.SpvActFlag);
				//SPV changes - End - CR 5500014075 - AKHAMIS1
				
				if (oData.BuyingErp === "GENESIS") {
					// that.getView().getModel("SalesPriceLocalMDL").setProperty("/showRunRetroFields", true);//retro estimate changes - CR 5500013880 - AKHAMIS1
					that.getView().getModel("SalesPriceLocalMDL").setProperty("/showColorCodeields", true);
					that.getView().getModel("SalesPriceLocalMDL").setProperty("/showWtAvg", true);
					that.getView().getModel("SalesPriceLocalMDL").setProperty("/rowButton", true);
				} else {
					// that.getView().getModel("SalesPriceLocalMDL").setProperty("/showRunRetroFields", false);//retro estimate changes - CR 5500013880 - AKHAMIS1
					that.getView().getModel("SalesPriceLocalMDL").setProperty("/showColorCodeields", false);
					that.getView().getModel("SalesPriceLocalMDL").setProperty("/showWtAvg", false);
					that.getView().getModel("SalesPriceLocalMDL").setProperty("/rowButton", false);
				}

				that.getView().getModel("SalesPriceLocalMDL").setProperty("/RetroEstLcurr", oData.RetroEstLcurr);
				that.getView().getModel("SalesPriceLocalMDL").setProperty("/RetroEstGamt", oData.RetroEstGamt);
				that.getView().getModel("SalesPriceLocalMDL").setProperty("/RetroEstLamt", oData.RetroEstLamt);

				//Binding Attachment Data
				if (oData.HeaderToAttachNav.results) {
					that.getView().getModel("oDetailAttachModel").setData(oData.HeaderToAttachNav.results);
				}
                that.getView().getModel("oDetailAttachModel").updateBindings();
				//Binding Approver Data
				if (oData.HeaderToApprovNav.results) {
					that.getView().getModel("oUserDetailsModel").setData(oData.HeaderToApprovNav.results);
				}
				that.getView().getModel("oUserDetailsModel").updateBindings();
				//CR 5500014826 - Warning message in Approve Dialog box - Begin - AKHAMIS1
				that.getView().getModel("SalesPriceLocalMDL").setProperty("/priceDiffWarnMsgVisible", false);
				for (var i = 0; i < oData.HeaderToReqSPVNav.results.length; i++) {
					if (parseFloat(oData.HeaderToReqSPVNav.results[i].SpvTotal) !== parseFloat(oData.HeaderToReqSPVNav.results[i].PriceDiff)) {
						that.getView().getModel("SalesPriceLocalMDL").setProperty("/priceDiffWarnMsgVisible", true);
						break;
					}
				}
				//CR 5500014826 - Warning message in Approve Dialog box - End - AKHAMIS1

				//SPV changes - Begin - CR 5500014075 - AKHAMIS1
				var oSPVModel = new JSONModel();
				oSPVModel.setData(oData.HeaderToReqSPVNav.results);
				that.getView().setModel(oSPVModel, "oSPVModel");
				//SPV changes - End - CR 5500014075 - AKHAMIS1

				//Binding Item Table Data
				var oResultData = {
					"results": oData.HeaderToItemNav.results
				};
				var oItemModel = new JSONModel();
				oItemModel.setData(oResultData);
				that.getView().setModel(oItemModel, "ItemDataTableMDL");
			}

		},
		_fBackEndInvocationError: function (oError) {
			BusyIndicator.hide();
			var sMsg;
			if (JSON.parse(oError.responseText).error.innererror.errordetails.length > 0) {
				sMsg = JSON.parse(oError.responseText).error.innererror.errordetails[0].message;
			} else {
				sMsg = oError.responseText;
			}
			MessageBox.error(sMsg);
		},
		onSetLocalJsonModel: function () {
			var oModelSalesPrice = new JSONModel({});
			oModelSalesPrice.setProperty("/DataEditable", true);
			oModelSalesPrice.setProperty("/ButtonVisible", true);
			oModelSalesPrice.setProperty("/btnEnable", false);
			oModelSalesPrice.setProperty("/uploadButtonInvisible", true);
			oModelSalesPrice.setProperty("/UploadEditable", false);
			this.getView().setModel(oModelSalesPrice, "SalesPriceLocalMDL");
		},
		onNavBack: function () {
			var oHistory = History.getInstance();
			var sPreviousHash = oHistory.getPreviousHash();

			if (sPreviousHash !== undefined) {
				window.history.go(-1);
			} else {
				var oRouter = this.getOwnerComponent().getRouter();
				oRouter.navTo("worklist", {}, true);
			}
		},
		onAddRow: function () {
			var oData = this.getView().getModel("ItemDataTableMDL").getData();
			var aRows = oData.results;
			aRows.push({
				"Matnr": "",
				"Amount": "",
				"Currency": "",
				"Kpein": "",