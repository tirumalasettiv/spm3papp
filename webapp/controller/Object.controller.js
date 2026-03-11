/*global location*/
sap.ui.define([
	"spm3pa/ZFX_SPM3pApp/controller/BaseController",
	"sap/ui/model/json/JSONModel",
	"sap/ui/core/routing/History",
	"sap/ui/comp/valuehelpdialog/ValueHelpDialog",
	"sap/ui/export/Spreadsheet",
	"sap/m/Token",
	"sap/ui/model/Filter",
	"spm3pa/ZFX_SPM3pApp/model/formatter"
], function (
	BaseController,
	JSONModel,
	History,
	ValueHelpDialog,
	Spreadsheet,
	Token,
	Filter,
	formatter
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
			oApproveDialog = new sap.m.Dialog({
				title: "Approve Request",
				type: "Message",
				state: 'Success',
				content: [
					//CR 5500014826 - Begin - AKHAMIS1
					new sap.m.MessageStrip({
						text: "There are some entries in SPV INFO where Sum of all SPVs is not equal to ZPO1 price difference. Do you still wish to proceed?",
						showIcon: true,
						type: "Warning",
						visible: this.getView().getModel("SalesPriceLocalMDL").getProperty("/priceDiffWarnMsgVisible"),
						class: "sapUiMediumMarginBottom"
					}),
					//CR 5500014826 - End - AKHAMIS1
					new sap.m.Label({
						text: "Comment"
					}),
					new sap.m.TextArea('confirmDialogArea', {
						maxLength: 500,
						liveChange: function (oEvent) {
							var sText = oEvent.getParameter('value');
							var sParent = oEvent.getSource().getParent();
							//	sParent.getBeginButton().setEnabled(sText.length > 0);
						},
						width: "100%"
					})

				],
				beginButton: new sap.m.Button({
					text: 'Approve',
					press: function () {
						var sComments = sap.ui.getCore().byId('confirmDialogArea').getValue();
						var sStatus = "APPROVED";
						that.onActionBtnPress(sComments, sStatus);
						oApproveDialog.close();
					}
				}),
				endButton: new sap.m.Button({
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
			oApproveDialog = new sap.m.Dialog({
				title: "Reject Request",
				type: "Message",
				state: 'Error',
				content: [
					new sap.m.Label({
						text: "Comment"
					}),
					new sap.m.TextArea('confirmDialogArea', {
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
				beginButton: new sap.m.Button({
					text: 'Deny',
					enabled: false,	//SPV Changes - CR 5500014810 - AKHAMIS1
					press: function () {
						var sComments = sap.ui.getCore().byId('confirmDialogArea').getValue();
						var sStatus = "DENIED";
						that.onActionBtnPress(sComments, sStatus);
						oApproveDialog.close();
					}
				}),
				endButton: new sap.m.Button({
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
			sap.ui.core.BusyIndicator.show();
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
						sap.ui.core.BusyIndicator.hide();
						oDataResponce = response;
						if (oDataResponce.statusCode === "201") {
							if (oData.Flag !== "S") {
								sMessage = oData.Message;
								//sap.m.MessageToast.show(sMessage);
								var bCompact = !!that.getView().$().closest(".sapUiSizeCompact").length;
								sap.m.MessageBox.information(
									sMessage, {
										styleClass: bCompact ? "sapUiSizeCompact" : ""
									}
								);
							} else {
								sMessage = sStatus;
								sap.m.MessageToast.show(sMessage);
								that.getRouter().navTo("worklist");
							}

						}

					},

					error: function (response) {
						sap.ui.core.BusyIndicator.hide();
						var sMsg;
						if (JSON.parse(response.responseText).error.innererror.errordetails.length > 0) {
							sMsg = JSON.parse(response.responseText).error.innererror.errordetails[0].message;
						} else {
							sMsg = response.responseText;
						}
						sap.m.MessageBox.error(sMsg);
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
					sap.m.MessageToast.show("Spreadsheet export has finished");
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
				type: sap.ui.export.EdmType.String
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
				type: sap.ui.export.EdmType.Date
			}, {
				property: "Datbi",
				label: "Valid To",
				type: sap.ui.export.EdmType.Date

			}, {
				property: "ContractNum",
				label: "Contract Number"
			}, {
				property: "ContractDate",
				label: "Contract Date",
				type: sap.ui.export.EdmType.Date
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
					if (oData.HeaderToReqSPVNav.results[i].PriceDiffVsSpv !== "0.00") {
						that.getView().getModel("SalesPriceLocalMDL").setProperty("/priceDiffWarnMsgVisible", true);
						break;
					}
				}
				//CR 5500014826 - End - AKHAMIS1
				//Binding Items Data
				//SPV changes - Begin - CR 5500014075 - AKHAMIS1
				// if (oData.HeaderToItemNav.results) {
				// 	that.getView().getModel("ItemDataTableMDL").setData(oData.HeaderToItemNav);
				// }
				var TableData = {results:[]};
				var aItemInfo = oData.HeaderToItemNav.results;
				var aSpvInfo = oData.HeaderToReqSPVNav.results;
				if (aSpvInfo.length > 0) {
					TableData.results = aItemInfo.map((eleItem,i) => {
						let spvIndex = aSpvInfo.findIndex(eleSpv => eleSpv.ItemNo === eleItem.ItemNo);
						if (spvIndex !== -1) {
							return {...eleItem,...aSpvInfo[spvIndex]}
						}
					});
					that.getView().getModel("ItemDataTableMDL").setData(TableData);
				} else {
					that.getView().getModel("ItemDataTableMDL").setData(oData.HeaderToItemNav);
				}
				//SPV changes - End - CR 5500014075 - AKHAMIS1
				that.getView().getModel("ItemDataTableMDL").updateBindings();
				/*
				oTemp_JSON.setProperty("/HeaderToMsgNav", dHeaderToMsgNav);
				oTemp_JSON.setProperty("/HeaderToItemNav", dHeaderToItemNav);
				oTemp_JSON.setProperty("/HeaderToUserNav", dHeaderToUserNav);*/
			}

		},

		/**
		 * Binds the view to the object path.
		 * @function
		 * @param {string} sObjectPath path to the object to be bound
		 * @private
		 */
		_bindView: function (sObjectPath) {
			var oViewModel = this.getModel("objectView"),
				oDataModel = this.getModel();

			this.getView().bindElement({
				path: sObjectPath,
				events: {
					change: this._onBindingChange.bind(this),
					dataRequested: function () {
						oDataModel.metadataLoaded().then(function () {
							// Busy indicator on view should only be set if metadata is loaded,
							// otherwise there may be two busy indications next to each other on the
							// screen. This happens because route matched handler already calls '_bindView'
							// while metadata is loaded.
							oViewModel.setProperty("/busy", true);
						});
					},
					dataReceived: function () {
						oViewModel.setProperty("/busy", false);
					}
				}
			});
		},

		_onBindingChange: function () {
			var oView = this.getView(),
				oViewModel = this.getModel("objectView"),
				oElementBinding = oView.getElementBinding();

			// No data for the binding
			if (!oElementBinding.getBoundContext()) {
				this.getRouter().getTargets().display("objectNotFound");
				return;
			}

			var oResourceBundle = this.getResourceBundle(),
				oObject = oView.getBindingContext().getObject(),
				sObjectId = oObject.ZspmReq,
				sObjectName = oObject.ZspmReq;

			oViewModel.setProperty("/busy", false);
			// Add the object page to the flp routing history
			this.addHistoryEntry({
				title: this.getResourceBundle().getText("objectTitle") + " - " + sObjectName,
				icon: "sap-icon://enter-more",
				intent: "#SalesPriceMaintenanceApprovalApplication-display&/ReqHeaderSet/" + sObjectId
			});

			oViewModel.setProperty("/saveAsTileTitle", oResourceBundle.getText("saveAsTileTitle", [sObjectName]));
			oViewModel.setProperty("/shareOnJamTitle", sObjectName);
			oViewModel.setProperty("/shareSendEmailSubject",
				oResourceBundle.getText("shareSendEmailObjectSubject", [sObjectId]));
			oViewModel.setProperty("/shareSendEmailMessage",
				oResourceBundle.getText("shareSendEmailObjectMessage", [sObjectName, sObjectId, location.href]));
		},
		//retro changes 
		//function to display the row color code information 
		onColorCodeInfoPress: function (oEvent) {
			// create popover
			if (!this._oColorCodePopover) {
				this._oColorCodePopover = sap.ui.xmlfragment("spm3pa.ZFX_SPM3pApp.fragment.ColorCodeInfo", this);
				this.getView().addDependent(this._oColorCodePopover);
			}

			// delay because addDependent will do a async rerendering and the actionSheet will immediately close without it.
			var oButton = oEvent.getSource();
			jQuery.sap.delayedCall(0, this, function () {
				this._oColorCodePopover.openBy(oButton);
			});
		},

		//Attachment functions
		onAttachmentPress: function (oEvent) {
			var oUploadCollection = oEvent.getSource();

			// Header Token
			var oCustomerHeaderToken = new sap.m.UploadCollectionParameter({
				name: "x-csrf-token",
				value: "securityTokenFromModel"
			});
			oUploadCollection.addHeaderParameter(oCustomerHeaderToken);
			sap.m.MessageToast.show("File Selected");
			// For Files to base64 string array-----
			excelContent = [];
			if (window.File && window.FileReader && window.FileList && window.Blob) {
				this._fnHandleFileSelect(oEvent);
			}
		},
		_fnHandleFileSelect: function (evt) {
			var j = 0;
			var files = evt.getParameters().files;
			for (var i = 0; i < files.length; i++) {
				var file = files[i];
				var Linum = j;
				var fname = file.name;
				var ftype = file.type;
				this._fnReadFile(file, Linum, fname, ftype);
				j = j + 1;
			}
		},

		_fnReadFile: function (file, Linum, fname, ftype1) {
			var reader = new FileReader();
			var _self = this;
			reader.onload = function (readerEvt) {
				var binaryString;
				if (!readerEvt) {
					binaryString = reader.content;
				} else {
					binaryString = readerEvt.target.result;
				}
				var base64 = btoa(binaryString);
				var xfdata = {
					ZspmReq: _self.getView().getModel("SalesPriceLocalMDL").getProperty("/ReqNo"),
					FileName: fname.toString(),
					// 	AttachType: ftype1.toString(),
					AttachCont: base64,
					AttachFlag: '',
					AttachFrom: 'A'
				};
				var oModel = _self.getOwnerComponent().getModel();
				oModel.create("/ReqAttachmentSet",
					xfdata, {
						success: function (oData, oResponse) {
							// everything is OK
							sap.m.MessageToast.show("File Uploaded.");
							_self._refreshAttachment();
						},

						error: function (response) {
							sap.m.MessageToast.show("Failed to Upload File.");
						}
					});
			};
			if (FileReader.prototype.readAsBinaryString === undefined) {
				FileReader.prototype.readAsBinaryString = function (
					fileData) {
					var binary = "";
					reader.onload = function (readerEvt) {
						var bytes = new Uint8Array(
							reader.result);
						var length = bytes.byteLength;
						for (var i = 0; i < length; i++) {
							binary += String.fromCharCode(bytes[i]);
						}
						that.content = binary;
						$(that).trigger("onload");
					};
					reader.readAsArrayBuffer(fileData);
					excelContent.push(fileData);
				};
			}
			reader.readAsBinaryString(file);
		},
		_refreshAttachment: function () {
			var oModel = this.getOwnerComponent().getModel();
			var sFilter = [];
			sFilter.push(new Filter({
				path: 'ZspmReq',
				operator: sap.ui.model.FilterOperator.EQ,
				value1: this.getView().getModel("SalesPriceLocalMDL").getProperty("/ReqNo")
			}));
			oModel.read("/ReqAttachmentSet", {
				filters: sFilter,
				success: function (oData, oResponse) {
					// everything is OK
					that.getView().getModel("oDetailAttachModel").setData(oData.results);
					that.getView().getModel("oDetailAttachModel").updateBindings();
				},

				error: function (response) {
					sap.m.MessageToast.show("Failed to Upload File.");
				}
			});
		},
		onDeleteItem: function (oEvent) {
			var sSelectedItemPath = oEvent.getSource().getBindingContext("oDetailAttachModel").sPath;
			var sAttchNo = this.getView().getModel("oDetailAttachModel").getProperty(sSelectedItemPath + "/AttachNo");
			var sAttachType = this.getView().getModel("oDetailAttachModel").getProperty(sSelectedItemPath + "/AttachType");
			sAttachType = sAttachType.replaceAll("/", "%2F")
			var sReqID = this.getView().getModel("SalesPriceLocalMDL").getProperty("/ReqNo");
			var _self = this;
			var oModel = this.getOwnerComponent().getModel();
			oModel.remove("/ReqAttachmentSet(ZspmReq='" + sReqID + "',AttachType='" + sAttachType + "',AttachNo='" + sAttchNo + "')", {
				success: function (oData) {
					eval();
					_self.getView().getModel("oDetailAttachModel").getData().splice(sSelectedItemPath.replace("/", ''), 1);
					_self.getView().getModel("oDetailAttachModel").refresh();
				},
				error: (this._fnBackEndInvocationError)
			});
		},

		/*event handler for row action */
		onRowAction: function (oEvent) {
			var oRow = oEvent.getParameter("row").getBindingContext("ItemDataTableMDL").getObject();
			var oDialog = this.fnGetValueHelpDialog(),
				oLoclMdl = this.getModel("SalesPriceLocalMDL"),
				oTable = oDialog.getContent()[0],
				aFilters, oRowTemplate;

			// const endDate = new Date(9999, 11, 31);// SPV Changes - Date is not needed in Filter - CR 5500014075 - AKHAMIS1
			aFilters = [new sap.ui.model.Filter("kschl", "EQ", oLoclMdl.getProperty("/Kschl")),
				new sap.ui.model.Filter("vkorg", "EQ", oLoclMdl.getProperty("/Vkorg")),
				new sap.ui.model.Filter("kunag", "EQ", oLoclMdl.getProperty("/Kunag")),
				new sap.ui.model.Filter("matnr", "EQ", oRow.Matnr)
				// new sap.ui.model.Filter("datbi", "BT", oRow.Datab, endDate)// SPV Changes - Date is not needed in Filter - CR 5500014075 - AKHAMIS1
			];
			/*this.getOwnerComponent().getModel().read("/ZSPM_IC_COND_PRICE",{
				filters: aFilters,
				success: function(oData){
					console.log(oData);
				}
			});*/
			oRowTemplate = new sap.m.ColumnListItem({
				vAlign: "Middle",
				cells: [
					new sap.m.Label({
						text: {
							path: 'datab',
							formatter: formatter.formatDate
						}
					}),
					new sap.m.Label({
						text: {
							path: 'datbi',
							formatter: formatter.formatDate
						}
					}),
					new sap.m.Label({
						text: "{konwa}",
						wrapping: true
					}),
					new sap.m.Label({
						text: "{price}",
						wrapping: true
					})
				]
			});

			var oSorter = new sap.ui.model.Sorter('datab');
			oTable.bindAggregation("items", {
				path: "/ZSPM_TP_COND_PRICE",
				filters: aFilters,
				template: oRowTemplate,
				sorter: oSorter
			});

			oDialog.open();
		},
		/*
			Function to get the Value help fragment
		*/
		fnGetValueHelpDialog: function () {
			if (!this.oDialogValueHelp) {
				this.oDialogValueHelp = sap.ui.xmlfragment("F4help",
					"spm3pa.ZFX_SPM3pApp.fragment.RetroInfoTable", this);
				this.getView().addDependent(this.oDialogValueHelp);
			}
			return this.oDialogValueHelp;
		},
		onDialogClose: function (oEvent) {
			oEvent.getSource().getParent().close();
		},
		onAvgPriInfoPress: function (oEvent) {
			// create popover
			if (!this._oWeigtAvgPriceInfoDlg) {
				this._oWeigtAvgPriceInfoDlg = sap.ui.xmlfragment("spm3pa.ZFX_SPM3pApp.fragment.WeigtAvgPriceInfo", this);
				this.getView().addDependent(this._oWeigtAvgPriceInfoDlg);
			}

			// delay because addDependent will do a async rerendering and the actionSheet will immediately close without it.
			var oButton = oEvent.getSource();
			jQuery.sap.delayedCall(0, this, function () {
				this._oWeigtAvgPriceInfoDlg.openBy(oButton);
			});
		},
		
		//SPV Changes - Begin - CR 5500014075 - AKHAMIS1
		onSPVInfoPress: function (oEvent) {
			// create popover
			if (!this._oSpvUserInfoDlg) {
				this._oSpvUserInfoDlg = sap.ui.xmlfragment("spm3pa.ZFX_SPM3pApp.fragment.SpvUserInfo", this);
				this.getView().addDependent(this._oSpvUserInfoDlg);
			}

			// delay because addDependent will do a async rerendering and the actionSheet will immediately close without it.
			var oButton = oEvent.getSource();
			jQuery.sap.delayedCall(0, this, function () {
				this._oSpvUserInfoDlg.open();
			});
		},
		
		onSpvInfoDialogClose: function() {
			this._oSpvUserInfoDlg.close();
		},
		
		onExportSpvTableData: function () {
			var aCols, aProducts, oSettings, oSheet,
				oResourceModel = this.getResourceBundle();
			aCols = this._exportSpvColumnConfig(oResourceModel);

			var oModelTable = this.getView().getModel("ItemDataTableMDL");
			aProducts = oModelTable.getProperty("/results");
			oSettings = {
				workbook: {
					columns: aCols
				},
				dataSource: aProducts,
				fileName: "SalesPriceMain_SPVData.xlsx"
			};
			oSheet = new Spreadsheet(oSettings);
			oSheet.build()
				.then(function () {
					sap.m.MessageToast.show("Spreadsheet export has finished");
				})
				.finally(function () {
				});
		},
		
		_exportSpvColumnConfig: function (oResourceModel) {
			var sPriceLabel = oResourceModel.getText("spvCurrPrice");
			if (this.getView().byId("idRBSpvActual").getSelected()) {
				sPriceLabel = oResourceModel.getText("spvOrgPrice");
			}
			var exportColumnConfiguration = [{
				property: "Matnr",
				label: oResourceModel.getText("materialNumber")
			}, {
				property: "DatabSpv",
				label: oResourceModel.getText("ValidFrom"),
				type: sap.ui.export.EdmType.Date
			}, {
				property: "DatbiSpv",
				label: oResourceModel.getText("ValidTo"),
				type: sap.ui.export.EdmType.Date
			}, {
				property: "Amount",
				label: oResourceModel.getText("spvNewPrice")
			}, {
				property: "CurPrice",
				label: sPriceLabel
			}, {
				property: "DiffPrice",
				label: oResourceModel.getText("spvPriceDiff")
			}, {
				property: "Zlta",
				label: oResourceModel.getText("zltaSD")
			}, {
				property: "Zltb",
				label: oResourceModel.getText("zltbSD")
			}, {
				property: "Znla",
				label: oResourceModel.getText("znlaSD")
			}, {
				property: "Zdss",
				label: oResourceModel.getText("zdssSD")
			}, {
				property: "Zvav",
				label: oResourceModel.getText("zvavSD")
			}, {
				property: "Zmat",
				label: oResourceModel.getText("zmatSD")
			}, {
				property: "Zmab",
				label: oResourceModel.getText("zmabSD")
			}, {
				property: "Zfxr",
				label: oResourceModel.getText("zfxrSD")
			}, {
				property: "Zppa",
				label: oResourceModel.getText("zppaSD")
			},{
				property: "Zetl",
				label: oResourceModel.getText("zetlSD")
			}, {
				property: "Zoth",
				label: oResourceModel.getText("zothSD")
			}, {
				property: "Ztoo",
				label: oResourceModel.getText("ztooSD")
			}, {	//SPV Changes - CR 5500014810 - Begin - AKHAMIS1
				property: "PriceDiffVsSpv",
				label: oResourceModel.getText("spvPriceDiffVsSpv")
			}, {	//SPV Changes - CR 5500014810 - End - AKHAMIS1
				property: "Justification",
				label: oResourceModel.getText("spvJustification")
			}, {
				property: "CommentsSpv",
				label: oResourceModel.getText("spvMsg")
			}];
			
			return exportColumnConfiguration;
		},
		
		onConditionInfo: function (oEvent) {
			var oRow = oEvent.getSource().getBindingContext("ItemDataTableMDL").getObject();
			var oDialog = this._fnGetValueHelpDialogSpv(),
				oLoclMdl = this.getModel("SalesPriceLocalMDL"),
				oTable = oDialog.getContent()[0],
				condition = oEvent.getSource().getParent().getAggregation("items")[0].getBindingInfo("text").binding.getPath(),
				aFilters, oRowTemplate;
			
			// const endDate = new Date(9999, 11, 31);
			aFilters = [new sap.ui.model.Filter("kschl", "EQ", condition.toUpperCase()),
				new sap.ui.model.Filter("vkorg", "EQ", oLoclMdl.getData().Vkorg),
				new sap.ui.model.Filter("kunag", "EQ", oLoclMdl.getData().Kunag),
				new sap.ui.model.Filter("matnr", "EQ", oRow.Matnr)
			];
		
			oRowTemplate = new sap.m.ColumnListItem({
				vAlign: "Middle",
				cells: [
					new sap.m.Label({
						text: {
							path: "datab",
							formatter: formatter.formatDate
						}
					}),
					new sap.m.Label({
						text: {
							path: "datbi",
							formatter: formatter.formatDate
						}
					}),
					new sap.m.Label({
						text: "{konwa}",
						wrapping: true
					}),
					new sap.m.Label({
						text: "{price}",
						wrapping: true
					})
				]
			});
			var oSorter = new sap.ui.model.Sorter("datab");
			oTable.bindAggregation("items", {
				path: "/ZSPVCONDPRICE",
				filters: aFilters,
				template: oRowTemplate,
				sorter: oSorter

			});

			oDialog.open();
		},
		
		/*
			Function to get the Value help fragment
		*/
		_fnGetValueHelpDialogSpv: function () {
			if (!this.oDialogValueHelpSpv) {
				this.oDialogValueHelpSpv = sap.ui.xmlfragment("F4helpSpv",
					"spm3pa.ZFX_SPM3pApp.fragment.SpvInfoTable", this);
				this.getView().addDependent(this.oDialogValueHelpSpv);
			}
			return this.oDialogValueHelpSpv;
		},
		
		onColorCodeSPVInfoPress: function (oEvent) {
			// create popover
			if (!this._oColorCodeSpvPopover) {
				this._oColorCodeSpvPopover = sap.ui.xmlfragment("spm3pa.ZFX_SPM3pApp.fragment.ColorCodeSpvInfo", this);
				this.getView().addDependent(this._oColorCodeSpvPopover);
			}

			// delay because addDependent will do a async rerendering and the actionSheet will immediately close without it.
			var oButton = oEvent.getSource();
			jQuery.sap.delayedCall(0, this, function () {
				this._oColorCodeSpvPopover.openBy(oButton);
			});
		}
		//SPV Changes - End - CR 5500014075 - AKHAMIS1

	});

});