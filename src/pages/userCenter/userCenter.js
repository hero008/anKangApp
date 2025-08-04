import React, { Component } from 'react';
import {
    View,
    Text,
    StyleSheet,
    Image,
    TouchableOpacity,
    ScrollView,
    Linking,
    DeviceEventEmitter
} from 'react-native'
import Header from '../../component/header'
import util from '../../common/utils'
import Icon from 'react-native-vector-icons/Ionicons'
import Modal from 'react-native-modalbox'
import { CommonActions, Link } from '@react-navigation/native';
import Api from '../../api/api'
import Loading from '../../component/loading'
import myStorage from '../../common/myStorage'

// 我的界面
export default class userCenter extends Component {
    constructor(props) {
        super(props)
        this.state = {
            isOpen: false,
            isLoading: false,
            userData: null,
            billData:null,
            isShow:false
        }
    }

    componentDidMount() {
        this.getUser()
        // 监控修改了个人信息
        DeviceEventEmitter.addListener('editUser',()=>{
            this.getUser()
        })
        this.getBill()
        DeviceEventEmitter.addListener('applySuc',()=>{
            this.getBill()
        })
    }

    // 获取我的几人,我的服务分
    getBill() {
        Api.getRewardInfo().then(res=>{
            this.setState({
                billData:res.data
            })
        })
    }
   // 获取到用户信息
    getUser() {
        this.setState({ isLoading: true })
        Api.userCenter().then(res => {
            this.setState({ isLoading: false })
            this.setState({
                userData: res.data
            })
        })
    }
  // 跳转
    onLink(component) {
        this.props.navigation.push(component)
    }
   // 联系客服
    onPhoneCall(){
        this.setState({isOpen:false})
        let data = this.userData
        if (data && data.customer_phone) {
            let tel = 'tel:' + data.customer_phone
            Linking.openURL(tel)
        }else{
            util.onToast('平台没有设置客服电话')
        }
    }
  // 联系客服弹框
    customModal() {
        return (
            <Modal
                isOpen={this.state.isOpen}
                swipeToClose={true}
                backdropPressToClose={true}
                position={'center'}
                onClosed={() => this.setState({ isOpen: false })}
                style={styles.modal_view}
            >
                <View style={styles.txt_position}>
                    <Text style={{ fontSize: 17, color: '#FFFFFF', fontWeight: "bold", marginBottom: 5 }}>联系客服</Text>
                    <Text style={{ fontSize: 11, color: '#FFFFFF' }}>专人专线无需等待</Text>
                </View>
                <Image
                    source={require('../../static/kefu.png')}
                    style={{ width: '100%', height: (util.size.width - 100) / 28 * 10 }}
                />
                <View style={{ paddingHorizontal: 20, paddingVertical: 25, flex: 1 }}>
                    <Text style={{ fontSize: 13, color: '#666666', lineHeight: 21 }}>我们将会全心全意为您提供满意周到的咨 询服务，也希望您能支持和监督我们的服 务!</Text>
                </View>
                <View style={{ alignItems: 'center', paddingBottom: 25 }}>
                    <TouchableOpacity onPress={()=>this.onPhoneCall()} style={styles.phone_call}>
                        <Text style={{ fontSize: 13, color: '#FFFFFF' }}>拨打电话热线</Text>
                    </TouchableOpacity>
                </View>
            </Modal>
        )
    }

    // 登出
    async logout() {
        await myStorage.removeStorage('userData')
        DeviceEventEmitter.emit('logout')
        const resetAction = CommonActions.reset({
            index: 1,
            routes: [
                { name: 'login' }
            ],
        })
        this.props.navigation.dispatch(resetAction)
    }

    // 邀请码弹框
    codeModal(){
        let userData = this.state.userData
        if(!userData){
            return false
        }
        return(
            <Modal
                isOpen={this.state.isShow}
                position={'center'}
                style={{width:200,height:200,backgroundColor:"transparent"}}
                onClosed={()=>this.setState({isShow:false})}
            >
                <Image
                    source={{uri:userData.qrcode_image}}
                    resizeMode={'cover'}
                    style={{width:200,height:200}}
                />
            </Modal>
        )
    }

    render() {
        let { userData,billData } = this.state
        return (
            <View style={{ flex: 1, backgroundColor: "#F7F7F7" }}>
                <Image source={require('../../static/user_bg.png')}
                    style={styles.user_bg}
                />
                <Header navigation={this.props.navigation} initObj={{ title: '我的', bg: 'transparent' }} />
                {
                    userData ?
                        <ScrollView style={{ flex: 1 }}>
                            <View style={styles.user_view}>
                                <View style={{ flexDirection: 'row' }}>
                                    <TouchableOpacity onPress={() => this.onLink('userInfo')} style={styles.avatar_view}>
                                        <Image
                                            source={userData.avatar ? { uri: userData.avatar } : (userData.grade==1?require('../../static/male.png'):require('../../static/female.png'))}
                                            style={{ width: 58, height: 58, borderRadius: 29 }}
                                        />
                                    </TouchableOpacity>
                                    <View style={{ paddingLeft: 10 }}>
                                        <Text style={{ fontSize: 18, color: "#000000", fontWeight: 'bold', marginBottom: 7 }}>{util.encryptionPhoneNumber(userData.phone)}</Text>
                                        {/* <Text style={{ fontSize: 12, color: '#000000', marginBottom: 3 }}>等级：XXX等级</Text> */}
                                        <Text style={{ fontSize: 12, color: '#000000' }}>用户昵称：{userData.real_name}（{userData.motorman_id}）</Text>
                                    </View>
                                </View>
                                <TouchableOpacity onPress={()=>this.setState({isShow:true})} style={{ alignItems: 'center' }}>
                                    <Image
                                        source={require('../../static/code.png')}
                                        style={{ width: 17, height: 17, marginBottom: 5 }}
                                    />
                                    <Text style={{ fontSize: 12, color: "#000000" }}>邀请码</Text>
                                </TouchableOpacity>
                            </View>
                            <View style={{ paddingHorizontal: 7.5 }}>
                                <View style={styles.user_item_view}>
                                    <TouchableOpacity onPress={() => this.onLink('myCancel')} style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
                                        <Text style={{ fontSize: 17, color: '#212E33', fontWeight: "bold", marginBottom: 10 }}>{userData.clearOrderCount||0}</Text>
                                        <Text style={{ fontSize: 12, color: "#465157" }}>我的取消</Text>
                                    </TouchableOpacity>
                                    {/* <TouchableOpacity onPress={() => this.onLink('myBill')} style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
                                        <Text style={{ fontSize: 17, color: '#212E33', fontWeight: "bold", marginBottom: 10 }}>{billData?billData.withdrawable:'--'}</Text>
                                        <Text style={{ fontSize: 12, color: "#465157" }}>司机钱包</Text>
                                    </TouchableOpacity> */}
                                    <TouchableOpacity onPress={() => this.onLink('serviceScore')} style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
                                        <Text style={{ fontSize: 17, color: '#212E33', fontWeight: "bold", marginBottom: 10 }}>{userData.new_score}</Text>
                                        <Text style={{ fontSize: 12, color: "#465157" }}>我的积分</Text>
                                    </TouchableOpacity>
                                    <TouchableOpacity onPress={() => this.onLink('serviceScore')} style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
                                        <Text style={{ fontSize: 17, color: '#212E33', fontWeight: "bold", marginBottom: 10 }}>{userData.new_score}</Text>
                                        <Text style={{ fontSize: 12, color: "#465157" }}>服务分</Text>
                                    </TouchableOpacity>
                                </View>
                                <TouchableOpacity onPress={() => this.onLink('security')} style={styles.save_center}>
                                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                                        <Image
                                            source={require('../../static/security.png')}
                                            style={{ width: 20, height: 20, marginRight: 10 }}
                                        />
                                        <Text style={{ fontSize: 13, color: "#212E33" }}>安全中心</Text>
                                    </View>
                                    <Icon name={'chevron-forward-outline'} size={15} color={'#C8C8C8'} />
                                </TouchableOpacity>
                                <View style={styles.func_view}>
                                    
                                    <TouchableOpacity onPress={() => this.onLink('orderList')} style={styles.func_item}>
                                        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                                            <Image
                                                source={require('../../static/trip.png')}
                                                style={{ width: 20, height: 20, marginRight: 10 }}
                                            />
                                            <Text style={{ fontSize: 13, color: "#212E33" }}>我的行程</Text>
                                        </View>
                                        <Icon name={'chevron-forward-outline'} size={15} color={'#C8C8C8'} />
                                    </TouchableOpacity>
                                    <TouchableOpacity onPress={() => this.onLink('myComment')} style={styles.func_item}>
                                        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                                            <Image
                                                source={require('../../static/comment.png')}
                                                style={{ width: 20, height: 20, marginRight: 10 }}
                                            />
                                            <Text style={{ fontSize: 13, color: "#212E33" }}>我的评价</Text>
                                        </View>
                                        <Icon name={'chevron-forward-outline'} size={15} color={'#C8C8C8'} />
                                    </TouchableOpacity>
                                    <TouchableOpacity onPress={()=>this.onLink('myCar')} style={styles.func_item}>
                                        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                                            <Image
                                                source={require('../../static/car.png')}
                                                style={{ width: 20, height: 20, marginRight: 10 }}
                                            />
                                            <Text style={{ fontSize: 13, color: "#212E33" }}>我的车辆</Text>
                                        </View>
                                        <Icon name={'chevron-forward-outline'} size={15} color={'#C8C8C8'} />
                                    </TouchableOpacity>
                                </View>
                                <TouchableOpacity onPress={() => this.onLink('messageCenter')} style={styles.save_center}>
                                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                                        <Image
                                            source={require('../../static/ring.png')}
                                            style={{ width: 20, height: 20, marginRight: 10 }}
                                        />
                                        <Text style={{ fontSize: 13, color: "#212E33" }}>消息中心</Text>
                                    </View>
                                    <Icon name={'chevron-forward-outline'} size={15} color={'#C8C8C8'} />
                                </TouchableOpacity>
                                <View style={styles.func_view}>
                                    <TouchableOpacity onPress={() => this.onLink('question')} style={styles.func_item}>
                                        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                                            <Image
                                                source={require('../../static/question.png')}
                                                style={{ width: 20, height: 20, marginRight: 10 }}
                                            />
                                            <Text style={{ fontSize: 13, color: "#212E33" }}>常见问题</Text>
                                        </View>
                                        <Icon name={'chevron-forward-outline'} size={15} color={'#C8C8C8'} />
                                    </TouchableOpacity>
                                    <TouchableOpacity onPress={() => this.onLink('common')} style={styles.func_item}>
                                        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                                            <Image
                                                source={require('../../static/common.png')}
                                                style={{ width: 20, height: 20, marginRight: 10 }}
                                            />
                                            <Text style={{ fontSize: 13, color: "#212E33" }}>通用</Text>
                                        </View>
                                        <Icon name={'chevron-forward-outline'} size={15} color={'#C8C8C8'} />
                                    </TouchableOpacity>
                                    <TouchableOpacity onPress={() => this.onLink('feedback')} style={styles.func_item}>
                                        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                                            <Image
                                                source={require('../../static/feedback.png')}
                                                style={{ width: 20, height: 20, marginRight: 10 }}
                                            />
                                            <Text style={{ fontSize: 13, color: "#212E33" }}>意见反馈</Text>
                                        </View>
                                        <Icon name={'chevron-forward-outline'} size={15} color={'#C8C8C8'} />
                                    </TouchableOpacity>
                                    <TouchableOpacity onPress={() => this.setState({ isOpen: true })} style={styles.func_item}>
                                        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                                            <Image
                                                source={require('../../static/service.png')}
                                                style={{ width: 20, height: 20, marginRight: 10 }}
                                            />
                                            <Text style={{ fontSize: 13, color: "#212E33" }}>联系客服</Text>
                                        </View>
                                        <Icon name={'chevron-forward-outline'} size={15} color={'#C8C8C8'} />
                                    </TouchableOpacity>
                                    <TouchableOpacity onPress={() => this.logout()} style={styles.func_item}>
                                        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                                            <Image
                                                source={require('../../static/exit.png')}
                                                style={{ width: 20, height: 20, marginRight: 10 }}
                                            />
                                            <Text style={{ fontSize: 13, color: "#212E33" }}>退出登录</Text>
                                        </View>
                                        <Icon name={'chevron-forward-outline'} size={15} color={'#C8C8C8'} />
                                    </TouchableOpacity>
                                </View>
                            </View>
                        </ScrollView> : null
                }
                {this.codeModal()}
                {this.customModal()}
                {this.state.isLoading && <Loading />}
            </View>
        )
    }
}
const styles = StyleSheet.create({
    user_bg: {
        width: '100%',
        height: util.size.width / 375 * 231,
        position: 'absolute',
        top: 0,
        left: 0,
        zIndex: -1
    },
    user_view: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: 15
    },
    avatar_view: {
        width: 60,
        height: 60,
        borderWidth: 1,
        borderColor: "#fff",
        borderRadius: 30
    },
    user_item_view: {
        borderRadius: 10,
        backgroundColor: "#fff",
        height: 90,
        flexDirection: 'row',
        paddingHorizontal: 15,
        marginBottom: 10
    },
    save_center: {
        height: 50,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 15,
        borderRadius: 10,
        backgroundColor: "#fff",
        marginBottom: 10
    },
    func_view: {
        borderRadius: 10,
        backgroundColor: "#fff",
        marginBottom: 10
    },
    func_item: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: 15,
    },
    modal_view: {
        width: util.size.width - 100,
        height: 300,
        backgroundColor: "#fff",
        borderRadius: 5
    },
    phone_call: {
        width: 160,
        height: 32,
        borderRadius: 16,
        backgroundColor: '#9FA7BD',
        alignItems: 'center',
        justifyContent: 'center'
    },
    txt_position: {
        position: 'absolute',
        top: 25,
        left: 20,
        zIndex: 9
    }
})