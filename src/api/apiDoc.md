getCode => 获取验证码 
    传参=> phone:手机号码 type: 'register'=注册 'recover'=找回密码

register => 注册
    传参=> real_name:真实姓名 verifyCode:验证码 phone:手机号码 password:密码 id_card:身份证号码 province_region_id:省id city_region_id:市id county_region_id:区id type_id:车辆类型id 
    car_number：车牌号码 car_weight:车重 car_pendant:车配置 driver_image:驾驶证 car_walk_imag:行驶证
    certification_image:资质 insurance_image:保单 insurance_max_date:保险到期时间

login => 登录
    传参=> phone:手机号码 password:密码

findPassword => 找回密码
    传参=> phone:手机号码 password:新密码 confirm:确认密码 code:验证码

getCarType => 获取车辆类型
    传参=> 无

getCarPendant => 获取车辆挂件
    传参=> car_type_id:车辆类型id
    
getRegion => 获取省市区
    传参=> parent_id:上级id

saveLocation => 保存司机位置
    传参=> motorman_sn:司机编号 lat:经纬度 lng:经纬度 other_info:其他信息

orderHall => 订单大厅
    传参=> motorman_sn:司机编号 page:分页 distance:起点位置和司机当前位置距离 单位km
    trip_type:出行类型(1:立即出行 0:预约出行) back_car:是否回程车(1:是 0:否)

acceptOrder => 接单
    传参=> motorman_sn:司机编号 order_sn:订单编号

refuseOrder => 拒绝订单(从订单大厅移除)
    传参=> motorman_sn:司机编号 order_sn:订单编号

orderList => 订单列表
    传参=> motorman_sn:司机编号 page:分页 sort:排序(1:升序 0:降序) 
    order_status:订单状态(wait:待接单 shipment:待装货 shipment_end:待运输 carriage_start:运输中 
    wait_sign:待签收 carriage_end:待支付 pay:已支付 cancel:已取消)

orderDetail => 订单详情
    传参=> motorman_sn:司机编号 order_sn:订单编号

saveShipment => 保存装、卸货信息
    传参=> cargo_total:实际装、卸数量 order_sn:订单编号 motorman_sn:司机编号 shipImg:装、卸凭证
    way_id:当前路线id order_status:订单状态 next_way_id:下一个路线id

uploadEvidence => 上传订单凭证
    传参=> motorman_sn:司机编号 order_sn:订单编号 
    unload_image:卸货凭证
    other_money:其他费用 other_money_image:其他费用凭证
    expressway_money:高速费 expressway_image:高速费凭证
    park_money:停车费 park_image:停车费凭证
    in_storage_money:入库费 in_storage_image:入库费凭证
    carry_money:装卸费 carry_money_image:装卸费凭证

cashPay => 线下收款
    传参=> motorman_sn:司机编号 order_sn:订单编号

cancelOrder => 取消订单
    传参=> motorman_sn:司机编号 order_sn:订单编号 cause_id:取消原因id

getCancelTxt => 呼气取消订单提示语 
     传参=> type(1:用户端 2:司机端)

getOrderFee => 获取订单费用明细
     传参=> order_sn:订单编号

getEvidence => 查看订单凭证
     传参=> order_sn:订单编号

userCenter => 获取用户信息
    传参=> motorman_sn:司机编号

editInfo => 修改用户信息
    传参=> motorman_sn:司机编号 image_file_avatar:头像 province_region_id:省id city_region_id:市id county_region_id:区id

getCarInfo => 获取车辆信息
    传参=> motorman_sn:司机编号

saveCarInfo => 修改车辆信息
    传参=> motorman_sn:司机编号 car_type_id:车辆类型id car_number:车牌号 car_weight:车重 pendant_ids:挂件id
    img_urls:真实车辆图片

feedback => 投诉建议
    传参=> motorman_sn:司机编号 content:内容
    
prizeInfo => 奖金明细
    传参=> motorman_sn:司机编号 page:分页 limit:分页 type:(1:待完成;2:已提现;3:全部)  data:日期 2020-10

getCashConfig => 获取提现配置
    传参=> motorman_sn:司机编号

submitCashOut => 申请提现
    传参=> motorman_sn:司机编号 money:金额 type(1:银行卡 2:支付宝 3:微信) phone:手机号码
    bank_account:银行卡号码 bank_name:银行名称 bank_user:银行账号
    alipay_account:支付宝账号 alipay_name:支付宝开户人
    wechat_account:微信账号

getCashRecord => 获取提现记录
    传参=> motorman_sn:司机编号

getDefaultRecord => 获取违约记录
    传参=> motorman_sn:司机编号 page:分页 limit:分页

uploadImage => 上传图片
    传参=> storageImage:图片文件流