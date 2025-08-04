import React from 'react';
import { fetchRequest, _fetchJava } from '../common/httpFetch'
module.exports = {
    getCode: (data) => fetchRequest('Motorman/verifyPhone', data, 'POST'),//获取验证码
    register: (data) => fetchRequest('Motorman/register', data, 'POST'),//注册
    findPassword: (data) => fetchRequest('Motorman/findPassword', data, 'POST'),//找回密码
    login: (data) => fetchRequest('Motorman/login', data, 'POST'),//登录
    getCarType: (data) => fetchRequest('Car/getCarType', data, 'GET'),//获取车辆类型
    getCarPendant: (data) => fetchRequest('Car/getCarTypePendant', data, 'GET'),//获取车辆挂件
    getRegion: (data) => fetchRequest('Region/show_region', data, 'GET'),//获取省市区
    saveLocation: (data) => fetchRequest('Motorman/saveMotormanLocation', data, 'POST'),//保存司机位置
    orderHall: (data) => fetchRequest('Motorman/orderCentre', data, 'GET'),//订单大厅
    getOnline: (data) => fetchRequest('Motorman/getMotormanOnlin', data),//获取在线状态
    acceptOrder: (data) => fetchRequest('Motorman/acceptOrder', data, 'POST'),//接单
    refuseOrder: (data) => fetchRequest('Motorman/refuseOrder', data, 'POST'),//拒绝订单
    orderList: (data) => fetchRequest('Motorman/motormanOrderList', data, 'GET'),//订单列表
    orderDetail: (data) => fetchRequest('Motorman/orderInfo', data, 'GET'),//订单详情
    saveShipment: (data) => fetchRequest('Motorman/saveShipment', data, 'POST'),//保存装、卸货信息
    uploadEvidence: (data) => fetchRequest('Motorman/uploadEvidence', data, 'POST'),//上传订单凭证
    cashPay: (data) => fetchRequest('Motorman/cashPay', data, 'POST'),//收款
    cancelOrder: (data) => fetchRequest('Motorman/clearOrder', data, 'POST'),//取消订单
    getCancelTxt: (data) => fetchRequest('Article/userClearOrderMsgList', data, 'GET'),//获取取消订单提示语
    getOrderFee: (data) => fetchRequest('Order/orderFreeInfo', data, 'GET'),//获取订单费用明细
    getEvidence: (data) => fetchRequest('Order/certificateList', data, 'GET'),//查看订单凭证
    userCenter: (data) => fetchRequest('Motorman/motormanCenter', data, 'GET'),//获取用户信息
    editInfo: (data) => fetchRequest('Motorman/editMotorman', data, 'POST'),//修改用户信息
    getCarInfo: (data) => fetchRequest('Car/motormanCarInfo', data, 'GET'),//获取车辆信息
    saveCarInfo: (data) => fetchRequest('Car/saveCarInfo', data, 'POST'),//修改车辆信息
    feedback: (data) => fetchRequest('Motorman/addIdea', data, 'POST'),//投诉建议
    prizeInfo: (data) => fetchRequest('Motorman/profitInfo', data, 'GET'),//奖金明细
    getCashConfig: (data) => fetchRequest('Motorman/getUserCashout', data, 'GET'),//获取提现配置
    submitCashOut: (data) => fetchRequest('Motorman/userCashout', data, 'POST'),//申请提现
    getCashRecord: (data) => fetchRequest('Motorman/cashoutList', data, 'GET'),//获取提现记录
    getDefaultRecord: (data) => fetchRequest('Motorman/getMotormanBreakList', data, 'GET'),//获取违约记录
    uploadImage: (data) => fetchRequest('index/uploadImage', data, 'POST'),//上传图片
    getPrize: (data) => fetchRequest('Motorman/showMotormanProfit', data),//获取收益
    getMemberRole: (data) => fetchRequest('shop/getUserShopList', data, 'POST'),//获取司机身份信息
    authCrew: (data) => fetchRequest('shop/motorcade', data, 'POST'),//认证车队
    getCrewMember: (data) => fetchRequest('shop/getShopMemberList', data),//获取车队成员
    getCrewFlowData: (data) => fetchRequest('shop/shopOrderHead', data),//获取车队月流水数据
    getCrewFlowList: (data) => fetchRequest('shop/shopOrderList', data),//获取车队月流水明细
    getOrderCode: (data) => fetchRequest('order/getOrderCodeImage', data),//获取订单太阳码
    createPay: (data) => fetchRequest('recharge/moneyRecharge', data, 'POST'),//生成支付订单
    getPayType: (data) => fetchRequest('pay/payTypeList', data),//获取支付方式
    requestPay: (data) => fetchRequest('recharge/pay', data, 'POST'),//申请支付
    feedback: (data) => fetchRequest('Motorman/addIdea', data, 'POST'),//意见反馈
    getDeposit: (data) => fetchRequest('money/getMotormanMoneyList', data),//获取押金
    getConfig: (data) => fetchRequest('Article/getAdminConfig', data),//获取平台设置
    getCashConfig: (data) => fetchRequest('Motorman/getUserCashout', data),//获取提现配置
    saveCashConfig: (data) => fetchRequest('Motorman/setUserCashoutByBank', data, 'POST'),//保存提现配置
    // applyCash: (data) => fetchRequest('motorman/userCashout', data, 'POST'),//申请提现
    getCashRecord: (data) => fetchRequest('motorman/cashoutList', data),//获取提现记录
    registerDriverOnCar: (data) => fetchRequest('motorman/motormanOneCar', data, 'POST'),//司机带车注册
    registerDriverNoCar: (data) => fetchRequest('motorman/motormanNoCar', data, 'POST'),//司机不带车注册
    registerUser: (data) => fetchRequest('motorman/registerMotorman', data, 'POST'),//注册用户
    saveImages: (data) => fetchRequest('motorman/editMotormanImage', data, 'POST'),//保存司机图片资料
    goOnline: (data) => fetchRequest('Motorman/editMotormanOnlin', data, 'POST'),//上线
    readyGo: (data) => fetchRequest('Motorman/preparatoryGo', data, 'POST'),//到达预约地
    reachStart: (data) => fetchRequest('Motorman/reach_address', data, 'POST'),//到达预约地
    depart: (data) => fetchRequest('Motorman/startDrive', data, 'POST'),//出发
    arrive: (data) => fetchRequest('Motorman/arriveAddress', data, 'POST'),//到达目的地
    finish: (data) => fetchRequest('Motorman/cashPay', data, 'POST'),//完成订单
    getArticle: (data) => fetchRequest('Motorman/articleList', data),//文章列表
    getArticleData: (data) => fetchRequest('Motorman/articleInfo', data),//获取文章详情
    priceDetail: (data) => fetchRequest('Order/orderMotormanFreeInfo', data),//价格明细
    checkFrontIDCard: (data) => fetchRequest('image/check_idcard_face', data, 'post'),//检测身份证正面图片是否合规
    checkBackIDCard: (data) => fetchRequest('image/check_idcard_back', data, 'POST'),//检测身份证背面图片是否合规
    checkFrontDriving: (data) => fetchRequest('image/check_driving_face', data, 'POST'),//检测行驶证正面/人脸面图片是否合规
    checkBackDriving: (data) => fetchRequest('image/check_driving_back', data, "POST"),//检测行驶证背面图片是否合规
    checkFrontDriver: (data) => fetchRequest('image/check_driver_face', data, 'POST'),//检测司机驾照正面/人脸面是否合规
    checkBackDriver: (data) => fetchRequest('image/check_driver_back', data, 'POST'),//检测司机驾照背面是否合规
    getModeConfig: (data) => fetchRequest('motorman/getMotormanOrderConfig', data),//获取模式设置
    getDistanceConfig: () => fetchRequest('index/getDistanceConfig'),//获取听单配置
    saveModeConfig: (data) => fetchRequest('motorman/editMotormanOrderConfig', data, 'POST'),//保存模式设置
    getNewOrder: () => fetchRequest('motorman/hasNewOrder'),//是否有新订单
    getCarList: () => fetchRequest('car/carList',),//获取绑定的车辆
    getDrivingInfo: (data, side) => fetchRequest(side == 'front' ? 'car/check_driving_face' : 'car/check_driving_back', data, 'POST'),//获取行驶证信息
    addCar: (data) => fetchRequest('car/addCar', data, 'POST'),//添加车辆
    setDefaultCar: (data) => fetchRequest('car/setDefaultCar', data, 'POST'),//设置默认车辆
    delCar: (data) => fetchRequest('car/delCar', data, 'POST'),//删除车辆
    getDynamic: (data) => fetchRequest('order/getOrderDynamic', data),//获取订单动态
    getUserData: () => fetchRequest('motorman/statistics'),// 获取司机统计数据
    getComment: (data) => fetchRequest('Motorman/getMotormanCommtent', data),//评价
    uploadaudio: (data) => fetchRequest('motorman/orderAudio', data, 'POST'),//上传订单录音
    getNotice: (data) => fetchRequest('motorman/getNoteList', data),//获取公告列表
    loginPhone: (data) => fetchRequest('motorman/codeLogin', data, 'POST'),//验证码登录
    getVirtuallyPhone: (data) => fetchRequest('index/getOrderUserPhone', data),//获取虚拟电话
    getOrderCount: (data) => fetchRequest('motorman/orderCount', data),//获取完成订单统计
    getTrack: (data) => fetchRequest('Motorman/getOrderLocation', data, 'POST'),//获取订单轨迹
    getScore: (data) => fetchRequest('motorman/scoreList', data),//获取积分列表
    checkOrder: (data) => fetchRequest('motorman/checkOrderInfo', data, "POST"),//获取是否抢到订单
    getBankList: (data) => fetchRequest('index/getBankList', data),//获取银行列表
    getSubBank: (data) => fetchRequest('index/getBankBranchList', data),//获取支行
    bindBank: (data) => fetchRequest('motorman/motormanBankReal', data, 'POST'),//银行进件 绑定银行卡
    getTemplate: () => fetchRequest('index/downBankDocx'),//获取模板链接
    getBankCode: () => fetchRequest('motorman/getBankPhoneCode'),//获取银行预览手机号验证码
    checkCode: (data) => fetchRequest('motorman/checkBankPhoneCode', data, 'POST'),//验证验证码
    getBankCard:(data)=>fetchRequest('motorman/bankCardInfo',data),//获取绑定的银行卡


    getRewardInfo: (data) => _fetchJava('/reward/me/summary?assetType=2', data),//从分销系统获取佣金信息
    getRewardMonthTotal: (month, type) => _fetchJava(`/reward/me/summary/${month}?assetType=2&withdrawStatus=${type}`),//分销获取月收益统计数据
    getRewardMonthList: (month, type, page) => _fetchJava(`/reward/me/details/${month}?assetType=2&withdrawStatus=${type}&page=${page}`),//获取收益统计列表
    getRewardSummary: (type) => _fetchJava(`/reward/me/total?assetType=2&withdrawStatus=${type}`),//获取收益统计
    getCashList: (id, data) => _fetchJava(`/front/withdraw/requests/${id}`, data),//获取提现列表
    getCashOrder: (data) => _fetchJava('/front/withdraw/request', data),//获取可提现的收益订单列表
    caclCashAmount: (amount) => _fetchJava(`/front/withdraw/fee/2/${amount}`),//计算提现预计到账金额
    applyCash: (data) => _fetchJava('/front/withdraw/request', data, 'POST'),//提交提现申请

    checkIdCard:(data)=>fetchRequest('image/existIdCardFace',data,'POST'),//检测用户是否上传身份证
    cancelDriver:(data)=>fetchRequest('motorman/unsubscribe',data,'POST'),//注销司机

    isMustBindCard:()=>fetchRequest('index/motormanMustBankRealName'),//是否必须绑定银行卡
    getPayment:()=>fetchRequest('index/getPaymentList'),//获取支付方式
    getSysConfig:()=>fetchRequest('index/configList'),//获取配置项

}