import React, { Component } from "react";
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  ScrollView,
  DeviceEventEmitter,
  Linking,
  TextInput,
} from "react-native";
import Header from "../../component/header";
import amapSerive from "../../common/amapService";
import { MapView } from "react-native-amap3d";
import Loading from "../../component/loading";
import Api from "../../api/api";
import util from "../../common/utils";
import AmapNavi, { AmapNaviType } from "../../nav/AmapNav";
import Slider from "../../component/slideButton";
import Modal from "react-native-modalbox";
import AudioRecord from "../../common/audioRecord";
import Icon from "react-native-vector-icons/Ionicons";
import { WebView } from "react-native-webview";
const audioRecord = new AudioRecord();
//orderRoute  进行中的订单界面
export default class orderRoute extends Component {
  constructor(props) {
    super(props);
    this.state = {
      latitude: "",
      longitude: "",
      zoomLevel: 17,
      isLoading: false,
      orderData: null,
      polyline: [],
      isOpen: false,
      inputAmount: "",
      payType: "",
      payments: [],
    };
  }

  async componentDidMount() {
    // 初始话录音
    let isAuthor = await audioRecord.init();
    if (isAuthor) {
      // 开始录音
      audioRecord.onStartRecord();
    } else {
      util.onToast("请允许开启录音权限");
    }

    // 当前位置
    amapSerive.getCurrentPosition().then((res) => {
      LOG("====>>>>>", JSON.stringify(res));
      let latitude = res.coords.latitude;
      let longitude = res.coords.longitude;
      this.setState({
        latitude,
        longitude,
      });
    });
    this.getOrder();
    this.setOrderTimer();
    // 获取支付方式
    Api.getPayment().then((res) => {
      let { payList, sendUserType } = res.data;

      this.setState({
        payments: payList,
        payType: sendUserType.key,
      });
    });
  }

  // 轮询获取订单
  setOrderTimer() {
    this.timer = setInterval(() => {
      this.getOrder(false);
    }, 5000);
  }

  // 清除定时器,停止录音
  async componentWillUnmount() {
    this.timer && clearInterval(this.timer);
    this.onStopRecord();
  }

  // 停止录音
  async onStopRecord() {
    let audio = await audioRecord.onStopRecord();
    if (audio && this.state.orderData) {
      let default_image = {
        uri: audio,
        type: "multipart/form-data",
        name: "test.mp3",
      };
      let da = {
        image_file_storageImage: default_image,
      };
      Api.uploadImage(da).then((res) => {
        let url = res.data.imageUrl;
        this.uploadAudio(url);
      });
    } else {
      LOG("=====>>>>>录音没开始或失败");
    }
  }
  // 上传录音
  uploadAudio(url) {
    let { orderData } = this.state;
    let obj = {
      order_sn: orderData.order_sn,
      url,
    };
    Api.uploadaudio(obj).then((res) => {
      LOG("====>>>>上传订单录音", res);
    });
  }

  // 设置loading
  changeLoading(val) {
    this.setState({ isLoading: val });
  }
  // 获取订单
  getOrder(bool = true) {
    if (bool) {
      this.changeLoading(true);
    }
    let obj = {
      type: 1,
    };
    Api.orderHall(obj).then((res) => {
      this.changeLoading(false);
      if (res.status == 0) {
        this.setState({
          orderData: res.data[0],
        });
      } else {
        if (bool) {
          util.onToast(res.msg);
          this.props.navigation.pop();
        }
      }
    });
  }

  getRoutePlan(data) {
    if (!data.endLat || !data.endLng) {
      return false;
    }
    let startLat = Number(data.startLat);
    let startLng = Number(data.startLng);
    let endLat = Number(data.endLat);
    let endLng = Number(data.endLng);
    let start = startLng.toFixed(6) + "," + startLat.toFixed(6);
    let end = endLng.toFixed(6) + "," + endLat.toFixed(6);
    amapSerive.routePlan(start, end).then((res) => {
      let steps = res.route.paths[0].steps;
      let polyline = [];
      for (let item of steps) {
        let line = item.polyline;
        let lines = line.split(";");
        for (let point of lines) {
          let p = point.split(",");
          let obj = {
            latitude: Number(p[1]),
            longitude: Number(p[0]),
          };
          polyline.push(obj);
        }
      }
      this.setState({
        polyline,
      });
    });
  }

  // 获取订单状态
  getStatusTxt() {
    let { orderData } = this.state;
    if (orderData) {
      let order_status = orderData.order_status;
      switch (order_status) {
        case 20:
          return "已接单";
        case 19:
          return "到达预约地";
        case 21:
          return "准备出发";
        case 30:
          return "进行中";
        case 31:
          return "到达目的地";
        case 41:
          return "已完成";
        default:
          return "订单详情";
      }
    } else {
      return "订单详情";
    }
  }
  // 获取后4为手机号
  getLastNumber(phone) {
    return phone.substr(-4, 4);
  }
  // 设置loading
  setLoading(val) {
    this.setState({ isLoading: val });
  }

  // 前往起点
  readyGo() {
    let { orderData } = this.state;
    let obj = {
      order_sn: orderData.order_sn,
    };
    this.setLoading(true);
    this.slider?.resetBar();

    Api.readyGo(obj).then((res) => {
      if (res.data && res.data.audio) {
        util.playSound(res.data.audio);
      }
      this.setLoading(false);
      util.onToast(res.msg);
      if (res.status == 0) {
        // 订单变化,全局通知
        DeviceEventEmitter.emit("changeOrder");
        orderData.order_status = 19;
        this.setState({ orderData });
      }
    });
  }

  // 到达预约地

  reachPlace() {
    let { orderData } = this.state;
    let obj = {
      order_sn: orderData.order_sn,
    };
    this.setLoading(true);
    this.slider?.resetBar();
    Api.reachStart(obj).then((res) => {
      if (res.data && res.data.audio) {
        util.playSound(res.data.audio);
      }
      this.setLoading(false);
      util.onToast(res.msg);
      if (res.status == 0) {
        DeviceEventEmitter.emit("changeOrder");
        orderData.order_status = 21;
        this.setState({ orderData });
      }
    });
  }

  // 开始出发

  depart() {
    let { orderData } = this.state;
    let obj = {
      order_sn: orderData.order_sn,
    };
    this.setLoading(true);
    this.slider?.resetBar();
    Api.depart(obj).then((res) => {
      if (res.data && res.data.audio) {
        util.playSound(res.data.audio);
      }
      this.setLoading(false);
      util.onToast(res.msg);
      if (res.status == 0) {
        // 订单变化,全局通知
        DeviceEventEmitter.emit("changeOrder");
        orderData.order_status = 30;
        this.setState({ orderData });
      }
    });
  }

  //到达目的地

  async arrive() {
    let { orderData } = this.state;
    let poi = await amapSerive.getCurrentPosition(); // 获取当前定位
    let obj = {
      order_sn: orderData.order_sn,
      end_location: JSON.stringify(this.formatAddress(poi)),
    };
    this.setLoading(true);
    this.slider?.resetBar();
    Api.arrive(obj).then((res) => {
      if (res.data && res.data.audio) {
        util.playSound(res.data.audio);
      }
      this.setLoading(false);
      util.onToast(res.msg);
      if (res.status == 0) {
        // 订单变化,全局通知
        DeviceEventEmitter.emit("changeOrder");
        orderData.order_status = 31;
        this.setState({ orderData });
      }
    });
  }

  // 完成订单
  async finish() {
    this.slider?.resetBar();
    let { orderData, inputAmount, payType, payments } = this.state;
    if (!inputAmount) {
      this.timer && clearInterval(this.timer);
      this.setState({ isOpen: true });
      return false;
    }
    let index = payments.findIndex((item) => {
      return item.key == payType;
    });
    if (index < 0) {
      util.onToast("请选择正式方式");
      return false;
    }

    if (!this.isPrice(inputAmount)) {
      util.onToast("请输入正确金额");
      return false;
    }
    // if (inputAmount < 10) {
    //     util.onToast('结算金额不得低于10元')
    //     return false
    // }

    let poi = await amapSerive.getCurrentPosition(); // 获取当前定位
    let obj = {
      order_sn: orderData.order_sn,
      end_location: JSON.stringify(this.formatAddress(poi)),
      money: inputAmount,
      payType: payType,
    };
    this.setLoading(true);
    Api.finish(obj).then((res) => {
      this.onStopRecord();
      if (res.data && res.data.audio) {
        util.playSound(res.data.audio);
      }
      this.setState({ inputAmount: "" });
      this.setLoading(false);
      util.onToast(res.msg);
      if (res.status == 0) {
        //订单变化 全局通知
        DeviceEventEmitter.emit("changeOrder");
        this.props.navigation.pop();
      }
    });
  }

  formatAddress(poi) {
    let location = poi.location;
    let coords = poi.coords;
    let obj = {
      address: location.address,
      address_component: {
        nation: location.country,
        province: location.province,
        city: location.city,
        district: location.district,
        street: location.street,
        street_number: location.streetNumber,
      },
      latitude: coords.latitude,
      longitude: coords.longitude,
      name: location.poiName,
    };
    return obj;
  }

  // 判断金额
  isPrice(str) {
    let reg = /^(([1-9]\d*)|\d)(\.\d{1,2})?$/;
    let bool = reg.test(str);
    LOG("======金额正则判断===", bool);
    return bool;
  }

  // 取消订单
  cancelOrder() {
    let { orderData } = this.state;
    this.props.navigation.push("cancelOrder", {
      order_sn: orderData.order_sn,
      callback: () => {
        // 停止录音返回的上一页
        this.onStopRecord();
        this.props.navigation.pop();
      },
    });
  }

  orderBtnView(order_status) {
    if (order_status == 20) {
      // return (
      //     <View style={{ flexDirection: 'row', paddingTop: 20 }}>
      //         <TouchableOpacity onPress={() => this.cancelOrder()} style={styles.cancel_btn}>
      //             <Text style={{ fontSize: 15, color: "#000", fontWeight: 'bold' }}>取消订单</Text>
      //         </TouchableOpacity>
      //         <TouchableOpacity onPress={() => this.readyGo()} style={styles.confirm_btn}>
      //             <Text style={{ fontSize: 15, color: "#000", fontWeight: 'bold' }}>前往预约地</Text>
      //         </TouchableOpacity>
      //     </View>
      // )
      return (
        <Slider
          ref={(ref) => (this.slider = ref)}
          childrenContainer={{ backgroundColor: "#d7d7d7" }}
          onEndReached={() => {
            this.readyGo();
          }}
          containerStyle={{
            backgroundColor: "#d7d7d7",
            borderRadius: 10,
            overflow: "hidden",
            alignItems: "center",
            justifyContent: "center",
            width: "100%",
          }}
          sliderElement={
            <Image
              style={{
                width: 30,
                height: 40,
              }}
              source={require("../../static/slide.png")}
            />
          }
        >
          <Text style={{ fontSize: 14, color: "#333" }}>前往起点</Text>
        </Slider>
      );
    } else if (order_status == 19) {
      return (
        <Slider
          ref={(ref) => (this.slider = ref)}
          childrenContainer={{ backgroundColor: "#d7d7d7" }}
          onEndReached={() => {
            this.reachPlace();
          }}
          containerStyle={{
            backgroundColor: "#d7d7d7",
            borderRadius: 10,
            overflow: "hidden",
            alignItems: "center",
            justifyContent: "center",
            width: "100%",
          }}
          sliderElement={
            <Image
              style={{
                width: 30,
                height: 40,
              }}
              source={require("../../static/slide.png")}
            />
          }
        >
          <Text style={{ fontSize: 14, color: "#333" }}>到达预约地</Text>
        </Slider>
      );
      // return (
      //     <View style={{ flexDirection: 'row', paddingTop: 20 }}>
      //         <TouchableOpacity onPress={() => this.cancelOrder()} style={styles.cancel_btn}>
      //             <Text style={{ fontSize: 15, color: "#000", fontWeight: 'bold' }}>取消订单</Text>
      //         </TouchableOpacity>
      //         <TouchableOpacity onPress={() => this.reachPlace()} style={styles.confirm_btn}>
      //             <Text style={{ fontSize: 15, color: "#000", fontWeight: 'bold' }}>到达预约地</Text>
      //         </TouchableOpacity>
      //     </View>
      // )
    } else if (order_status == 21) {
      return (
        <Slider
          ref={(ref) => (this.slider = ref)}
          childrenContainer={{ backgroundColor: "#d7d7d7" }}
          onEndReached={() => {
            this.depart();
          }}
          containerStyle={{
            backgroundColor: "#d7d7d7",
            borderRadius: 10,
            overflow: "hidden",
            alignItems: "center",
            justifyContent: "center",
            width: "100%",
          }}
          sliderElement={
            <Image
              style={{
                width: 30,
                height: 40,
              }}
              source={require("../../static/slide.png")}
            />
          }
        >
          <Text style={{ fontSize: 14, color: "#333" }}>开始出发</Text>
        </Slider>
      );
      // return (
      //     <View style={{ flexDirection: 'row', paddingTop: 20 }}>
      //         <TouchableOpacity onPress={() => this.cancelOrder()} style={styles.cancel_btn}>
      //             <Text style={{ fontSize: 15, color: "#000", fontWeight: 'bold' }}>取消订单</Text>
      //         </TouchableOpacity>
      //         <TouchableOpacity onPress={() => this.depart()} style={styles.confirm_btn}>
      //             <Text style={{ fontSize: 15, color: "#000", fontWeight: 'bold' }}>开始出发</Text>
      //         </TouchableOpacity>
      //     </View>
      // )
    } else if (order_status == 30) {
      // return (
      //     <View style={{ flexDirection: 'row', paddingTop: 20 }}>
      //         <TouchableOpacity onPress={() => this.arrive()} style={styles.confirm_btn}>
      //             <Text style={{ fontSize: 15, color: "#000", fontWeight: 'bold' }}>到达目的地</Text>
      //         </TouchableOpacity>
      //     </View>
      // )
      return (
        <Slider
          ref={(ref) => (this.slider = ref)}
          childrenContainer={{ backgroundColor: "#d7d7d7" }}
          onEndReached={() => {
            this.arrive();
          }}
          containerStyle={{
            backgroundColor: "#d7d7d7",
            borderRadius: 10,
            overflow: "hidden",
            alignItems: "center",
            justifyContent: "center",
            width: "100%",
          }}
          sliderElement={
            <Image
              style={{
                width: 30,
                height: 40,
              }}
              source={require("../../static/slide.png")}
            />
          }
        >
          <Text style={{ fontSize: 14, color: "#333" }}>到达目的地</Text>
        </Slider>
      );
    } else {
      // return (
      //     <View style={{ flexDirection: 'row', paddingTop: 20 }}>
      //         <TouchableOpacity onPress={() => this.finish()} style={styles.confirm_btn}>
      //             <Text style={{ fontSize: 15, color: "#000", fontWeight: 'bold' }}>完成订单</Text>
      //         </TouchableOpacity>
      //     </View>
      // )
      return (
        <Slider
          ref={(ref) => (this.slider = ref)}
          childrenContainer={{ backgroundColor: "#d7d7d7" }}
          onEndReached={() => {
            this.finish();
          }}
          containerStyle={{
            backgroundColor: "#d7d7d7",
            borderRadius: 10,
            overflow: "hidden",
            alignItems: "center",
            justifyContent: "center",
            width: "100%",
          }}
          sliderElement={
            <Image
              style={{
                width: 30,
                height: 40,
              }}
              source={require("../../static/slide.png")}
            />
          }
        >
          <Text style={{ fontSize: 14, color: "#333" }}>完成订单</Text>
        </Slider>
      );
    }
  }
  // 导航
  async onNavi() {
    let { orderData } = this.state;
    let order_status = orderData.order_status;
    let end;
    let start;
    if (order_status == 19 || order_status == 20 || order_status == 21) {
      end = {
        latitude: Number(orderData.startLat),
        longitude: Number(orderData.startLng),
        name: orderData.startAddress,
      };
    } else {
      if (!orderData.endLat || !orderData.endLng) {
        util.onToast("客户还添加目的地");
        return false;
      }
      end = {
        latitude: Number(orderData.endLat),
        longitude: Number(orderData.endLng),
        name: orderData.endAddress,
      };
    }
    if (Platform.OS == "ios") {
      let url = `https://maps.apple.com/?daddr=${end.name}&dirflg=d`;
      Linking.openURL(url);
    } else {
      this.setLoading(true);
      let poi = await amapSerive.getCurrentPosition(); // 获取当前定位
      start = {
        latitude: poi.coords.latitude,
        longitude: poi.coords.longitude,
        name: "当前位置",
      };
      this.setLoading(false);
      console.log('原生导航')
      // 高德原生导航
      AmapNavi.showRouteActivity([start, end], AmapNaviType.DRIVER);
    }
  }

  //打电话
  onPhoneCall() {
    Api.userCenter().then((res) => {
      let data = res.data;
      if (data && data.customer_phone) {
        let tel = "tel:" + data.customer_phone;
        Linking.openURL(tel);
      } else {
        util.onToast("平台没有设置客服电话");
      }
    });
  }
  // 联系客户
  onVirtPhoneCall() {
    let item = this.state.orderData;
    let obj = {
      order_sn: item.order_sn,
      identity: "user",
    };
    Api.getVirtuallyPhone(obj).then((res) => {
      LOG("====>>>>>获取用户虚拟===", res);
      if (res.status == 0) {
        let phone = res.data.phone;
        let tel = "tel:" + phone;
        Linking.openURL(tel);
      }
    });
  }

  // 结算金额弹框
  amountModal() {
    let { inputAmount, payType, payments } = this.state;
    let bool = inputAmount;
    return (
      <Modal
        isOpen={this.state.isOpen}
        position={"bottom"}
        swipeToClose={false}
        backdropPressToClose={true}
        style={styles.modal_view}
        onClosed={() => this.setState({ isOpen: false, inputAmount: "" })}
      >
        <View style={{ flex: 1 }}>
          <View style={{ paddingBottom: 20, alignItems: "center" }}>
            <Text>结算金额</Text>
          </View>
          <View style={styles.input_view}>
            <TextInput
              value={this.state.inputAmount}
              placeholder={"请输入"}
              underlineColorAndroid={"transparent"}
              style={{ flex: 1, fontSize: 12, color: "#333" }}
              onChangeText={(txt) => this.setState({ inputAmount: txt })}
            />
          </View>
          <View style={{ flexDirection: "row" }}>
            <View style={{ width: 100 }}>
              <Text>支付方式{payments.length}</Text>
            </View>
            <View style={{ flex: 1, flexDirection: "row" }}>
              {payments.map((item, index) => {
                return (
                  <TouchableOpacity
                    onPress={() => this.setState({ payType: item.key })}
                    style={{
                      flex: 1,
                      alignItems: "center",
                      flexDirection: "row",
                    }}
                    key={index}
                  >
                    <Icon
                      name={
                        payType == item.key
                          ? "checkmark-circle"
                          : "ellipse-outline"
                      }
                      size={18}
                      color={payType == item.key ? "#F1B603" : "#9a9a9a"}
                    />
                    <Text style={{ marginLeft: 5 }}>{item.msg}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        </View>
        <TouchableOpacity
          disabled={!bool}
          onPress={() => this.finish()}
          style={[
            styles.confirm_btn,
            { flex: 0, backgroundColor: bool ? "#F1B603" : "#d7d7d7" },
          ]}
        >
          <Text style={{ fontSize: 14, color: "#fff" }}>确定</Text>
        </TouchableOpacity>
      </Modal>
    );
  }

  render() {
    const data = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Document</title>

    <style>
         *{
            margin: 0;
            padding: 0;
        }
        html,body{
            width: 100%;
            height: 100%;
        }
        #container{
            width: 100%;
            height: 100%;
        }
    </style>
             <script src="https://map.qq.com/api/gljs?v=1.exp&key=L6XBZ-YPI3B-SA5UV-JKC4G-CRKEV-LHBJ4"></script>

      <script>
        //地图初始化函数，本例取名为init，开发者可根据实际情况定义
     function initMap() {
            //定义地图中心点坐标
            var center = new TMap.LatLng(39.984120, 116.307484)
            //定义map变量，调用 TMap.Map() 构造函数创建地图
            var map = new TMap.Map(document.getElementById('container'), {
                center: center,//设置地图中心点坐标
                //zoom: 17.2,   //设置地图缩放级别
                //pitch: 43.5,  //设置俯仰角
                //rotation: 45    //设置地图旋转角度
            });
        }
    </script>

</head>
<body onLoad="initMap()">
    <!-- 定义地图显示容器 -->
    <div id="container"></div>
</body>
</html>`;
    const injectedJS = `
window.latitude = ${this.state.latitude};

    window.longitude = ${this.state.longitude};
  function initMap() {
            //定义地图中心点坐标
            var center = new TMap.LatLng(window.latitude,window.longitude)
            //定义map变量，调用 TMap.Map() 构造函数创建地图
            var map = new TMap.Map(document.getElementById('container'), {
                center: center,//设置地图中心点坐标
                zoom: 17.2,   //设置地图缩放级别
              //  pitch: 43.5,  //设置俯仰角
               // rotation: 45    //设置地图旋转角度
            });
        }
            initMap();
            true;

`;
    let { latitude, longitude, orderData, polyline } = this.state;
    return (
      <View style={{ flex: 1 }}>
        <Header
          navigation={this.props.navigation}
          initObj={{ title: this.getStatusTxt() }}
        />
        {latitude && longitude ? (
          <View style={{ flex: 1 }}>
            {/* <WebView
              style={{ flex: 1 }}
              originWhitelist={["*"]}
              source={{ html: data }}
              //    injectedJavaScript={injectedJS}
              javaScriptEnabled={true}
              domStorageEnabled={true}
            ></WebView> */}
           <MapView
                        ref={ref => (this.mapView = ref)}
                                style={{ flex: 1 }}
                                zoomLevel={this.state.zoomLevel}
                                showsTraffic
                                showsZoomControls={false}
                                locationEnabled={false}
                                coordinate={{
                                    latitude: latitude,
                                    longitude: longitude
                                }}
                                center={{
                                    latitude: latitude,
                                    longitude: longitude
                                }}
                            >
                                <MapView.Marker
                                    active={false}
                                    coordinate={{
                                        latitude: latitude,
                                        longitude: longitude
                                    }}
                                    icon={() => (
                                        <View style={styles.location_view3}>
                                            <Image
                                                source={require('../../static/cur_location.png')}
                                                resizeMode={'cover'}
                                                style={{ width: 30, height: 30 }}
                                            />
                                        </View>
                                    )}
                                >
                                    <View style={{ backgroundColor: "transparent" }} />
                                </MapView.Marker>
                                {
                                    orderData && orderData.startLat ?
                                        <MapView.Marker
                                            active={false}
                                            coordinate={{
                                                latitude: Number(orderData.startLat),
                                                longitude: Number(orderData.startLng)
                                            }}
                                            icon={() => (
                                                <View style={styles.location_view3}>
                                                    <Image
                                                        source={require('../../static/start_location.png')}
                                                        resizeMode={'cover'}
                                                        style={{ width: 40, height: 40 }}
                                                    />
                                                </View>
                                            )}
                                        >
                                            <View style={{ backgroundColor: "transparent" }} />
                                        </MapView.Marker> : null
                                }
                                {
                                    orderData && orderData.endLat ?
                                        <MapView.Marker
                                            active={false}
                                            coordinate={{
                                                latitude: Number(orderData.endLat),
                                                longitude: Number(orderData.endLng)
                                            }}
                                            icon={() => (
                                                <View style={styles.location_view3}>
                                                    <Image
                                                        source={require('../../static/end_location.png')}
                                                        resizeMode={'cover'}
                                                        style={{ width: 40, height: 40 }}
                                                    />
                                                </View>
                                            )}
                                        >
                                            <View style={{ backgroundColor: "transparent" }} />
                                        </MapView.Marker> : null
                                }
                                {
                                    polyline.length > 0 ?
                                        <MapView.Polyline
                                            width={5}
                                            colors={["#FC7E41", "#FC7E41"]}
                                            coordinates={polyline}
                                            gradient
                                        /> : null
                                }
                            </MapView>
            {orderData ? (
              <View style={styles.position_view}>
                <View
                  style={{
                    flexDirection: "row",
                    justifyContent: "space-between",
                    marginBottom: 15,
                  }}
                >
                  <TouchableOpacity onPress={() => this.cancelOrder()}>
                    <Image
                      source={require("../../static/cancal_order.png")}
                      style={{ width: 60, height: 60 }}
                    />
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => this.onNavi()}>
                    <Image
                      source={require("../../static/navi.png")}
                      style={{ width: 60, height: 60 }}
                    />
                  </TouchableOpacity>
                </View>
                <View style={styles.order_info}>
                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      paddingBottom: 15,
                      borderBottomWidth: 1,
                      borderBottomColor: "#F1F1F1",
                    }}
                  >
                    <View style={{ flex: 1 }}>
                      <Text
                        style={{
                          fontSize: 12,
                          color: "#333333",
                          lineHeight: 22,
                        }}
                      >
                        订单编号：{orderData.order_sn}
                      </Text>
                      <Text
                        style={{
                          fontSize: 12,
                          color: "#333333",
                          lineHeight: 22,
                        }}
                      >
                        客户名称：尾号
                        {this.getLastNumber(orderData.userInfo.phone)}
                        <Text style={{ color: "#F48000" }}>
                          [{orderData.userInfo.is_new ? "新用户" : "老用户"}]
                        </Text>
                      </Text>
                      <Text
                        style={{
                          fontSize: 12,
                          color: "#333333",
                          lineHeight: 22,
                        }}
                      >
                        订单类型：{orderData.Ordersource}
                      </Text>
                      <Text
                        style={{
                          fontSize: 12,
                          color: "#333333",
                          lineHeight: 22,
                        }}
                      >
                        所属区域：{orderData.areaname}
                      </Text>
                      <Text
                        style={{
                          fontSize: 12,
                          color: "#333333",
                          lineHeight: 22,
                        }}
                      >
                        客户订单：完成{orderData.order_num}单 取消
                        {orderData.cancel_num}单
                      </Text>
                    </View>
                    <View style={{ flexDirection: "row" }}>
                      <TouchableOpacity
                        onPress={() => this.onVirtPhoneCall()}
                        style={{ alignItems: "center" }}
                      >
                        <Image
                          source={require("../../static/phone_call.png")}
                          style={{ width: 35, height: 35, marginBottom: 10 }}
                        />
                        <Text style={{ fontSize: 12, color: "#333333" }}>
                          联系客户
                        </Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        onPress={() => this.onPhoneCall()}
                        style={{ alignItems: "center", marginLeft: 10 }}
                      >
                        <Image
                          source={require("../../static/phone_call.png")}
                          style={{ width: 35, height: 35, marginBottom: 10 }}
                        />
                        <Text style={{ fontSize: 12, color: "#333333" }}>
                          联系客服
                        </Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                  <View style={{ paddingTop: 15 }}>
                    <Text
                      style={{
                        fontSize: 13,
                        color: "#666666",
                        marginBottom: 10,
                      }}
                    >
                      {orderData.add_time}
                    </Text>
                    <View style={styles.place_item}>
                      <View style={[styles.place_icon, styles.start_icon]} />
                      <View
                        style={{
                          flex: 1,
                          paddingLeft: 10,
                          flexDirection: "row",
                          flexWrap: "wrap",
                        }}
                      >
                        <Text
                          numberOfLines={1}
                          style={{
                            fontSize: 13,
                            color: "#465157",
                            marginRight: 10,
                          }}
                        >
                          {orderData.startAddress}
                        </Text>
                      </View>
                    </View>
                    <View style={styles.place_item}>
                      <View style={[styles.place_icon, styles.end_icon]} />
                      <View
                        style={{
                          flex: 1,
                          paddingLeft: 10,
                          flexDirection: "row",
                        }}
                      >
                        <Text
                          numberOfLines={1}
                          style={{ fontSize: 13, color: "#465157" }}
                        >
                          {orderData.endAddress}
                        </Text>
                      </View>
                    </View>
                  </View>
                  {this.orderBtnView(orderData.order_status)}
                  <View style={{ alignItems: "center", paddingTop: 10 }}>
                    <Text style={{ fontSize: 12, color: "#999999" }}>
                      录音全程开启，保障您的安全
                    </Text>
                  </View>
                </View>
              </View>
            ) : null}
          </View>
        ) : null}
        {this.amountModal()}
        {this.state.isLoading && <Loading />}
      </View>
    );
  }
}
const styles = StyleSheet.create({
  position_view: {
    position: "absolute",
    bottom: 15,
    left: 15,
    right: 15,
  },
  order_info: {
    backgroundColor: "#fff",
    borderRadius: 10,
    padding: 15,
  },
  place_item: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 5,
  },
  place_icon: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  start_icon: {
    backgroundColor: "#0393DC",
  },
  end_icon: {
    backgroundColor: "#FC7E41",
  },
  cancel_btn: {
    width: 125,
    height: 44,
    backgroundColor: "#EAEFFB",
    borderRadius: 5,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10,
  },
  confirm_btn: {
    flex: 1,
    height: 44,
    backgroundColor: "#F1B603",
    borderRadius: 5,
    alignItems: "center",
    justifyContent: "center",
  },
  modal_view: {
    backgroundColor: "#fff",
    paddingVertical: 20,
    paddingHorizontal: 15,
    backgroundColor: "#fff",
    borderTopLeftRadius: 10,
    borderTopRightRadius: 15,
    height: 260,
  },
  input_view: {
    height: 44,
    borderWidth: 1,
    borderColor: "#eaeaea",
    borderRadius: 5,
    paddingHorizontal: 10,
    marginBottom: 20,
  },
});
